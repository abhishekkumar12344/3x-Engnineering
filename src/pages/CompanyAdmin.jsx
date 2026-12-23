import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback, Status } from '../components/Status';
import './AdminPanels.css';

const EMPTY_ROLE = { name: '', key: '', description: '', dataScope: 'company', permissions: [] };

export default function CompanyAdmin() {
  const { user, can } = useAuth();
  const authorized = can('users.create') && can('roles.manage') && can('departments.manage');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [roleForm, setRoleForm] = useState(EMPTY_ROLE);
  const [editingRole, setEditingRole] = useState('');
  const [userForm, setUserForm] = useState({
    name: '', email: '', password: '', roleIds: [], departmentId: '',
    workSkillsText: '', workerStatus: 'available', maxOpenWorkOrders: 5,
  });
  const [profileUser, setProfileUser] = useState(null);
  const [profileForm, setProfileForm] = useState({ workSkillsText: '', workerStatus: 'available', maxOpenWorkOrders: 5 });
  const [departmentForm, setDepartmentForm] = useState({ name: '', code: '', location: '' });

  const load = useCallback(async () => {
    const [userResult, roleResult, permissionResult, departmentResult] = await Promise.all([
      api.get('/admin/users'), api.get('/admin/roles'), api.get('/admin/permissions'), api.get('/admin/departments'),
    ]);
    return {
      users: userResult.data, roles: roleResult.data,
      permissions: permissionResult.data, departments: departmentResult.data,
    };
  }, []);
  const applyLoad = (result) => {
    setUsers(result.users); setRoles(result.roles);
    setPermissions(result.permissions); setDepartments(result.departments);
  };

  useEffect(() => {
    if (!authorized) return undefined;
    let active = true;
    load().then((result) => { if (active) applyLoad(result); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [authorized, load]);
  if (!authorized) return <Feedback error="This administration panel is limited to authorized Company Admins." />;

  const saveRole = async (event) => {
    event.preventDefault();
    setError(''); setOk('');
    try {
      const request = editingRole
        ? api.put(`/admin/roles/${editingRole}`, roleForm)
        : api.post('/admin/roles', roleForm);
      await request;
      setRoleForm(EMPTY_ROLE); setEditingRole('');
      setOk(editingRole ? 'Role updated.' : 'Role created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const saveUser = async (event) => {
    event.preventDefault();
    setError(''); setOk('');
    try {
      await api.post('/admin/users', {
        ...userForm,
        workSkills: userForm.workSkillsText.split(',').map((skill) => skill.trim()).filter(Boolean),
        maxOpenWorkOrders: Number(userForm.maxOpenWorkOrders),
      });
      setUserForm({
        name: '', email: '', password: '', roleIds: [], departmentId: '',
        workSkillsText: '', workerStatus: 'available', maxOpenWorkOrders: 5,
      });
      setOk('User created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const editWorkerProfile = (item) => {
    setProfileUser(item);
    setProfileForm({
      workSkillsText: (item.workSkills || []).join(', '),
      workerStatus: item.workerStatus || 'available',
      maxOpenWorkOrders: item.maxOpenWorkOrders || 5,
    });
  };
  const saveWorkerProfile = async (event) => {
    event.preventDefault();
    setError(''); setOk('');
    try {
      await api.patch(`/admin/users/${profileUser._id}/work-profile`, {
        workSkills: profileForm.workSkillsText.split(',').map((skill) => skill.trim()).filter(Boolean),
        workerStatus: profileForm.workerStatus,
        maxOpenWorkOrders: Number(profileForm.maxOpenWorkOrders),
      });
      setProfileUser(null);
      setOk('Work skills and availability updated.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const changeUserStatus = async (item) => {
    const status = item.status === 'active' ? 'disabled' : 'active';
    setError(''); setOk('');
    try {
      await api.patch(`/admin/users/${item._id}/status`, { status });
      setOk(`User ${status}.`);
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const saveDepartment = async (event) => {
    event.preventDefault();
    setError(''); setOk('');
    try {
      await api.post('/admin/departments', departmentForm);
      setDepartmentForm({ name: '', code: '', location: '' });
      setOk('Department created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const togglePermission = (key) => setRoleForm((current) => ({
    ...current,
    permissions: current.permissions.includes(key)
      ? current.permissions.filter((permission) => permission !== key)
      : [...current.permissions, key],
  }));
  const editRole = (role) => {
    setEditingRole(role._id);
    setRoleForm({
      name: role.name, key: role.key, description: role.description || '',
      dashboardKey: role.dashboardKey || '', dataScope: role.dataScope || 'company',
      permissions: role.permissions || [],
    });
  };
  const setRoleIds = (event) => setUserForm((current) => ({
    ...current,
    roleIds: [...event.target.selectedOptions].map((option) => option.value),
  }));

  return (
    <>
      <div className="row dashboard-heading">
        <div><h1>Company administration</h1><p>Manage users, roles and departments for this company.</p></div>
        {user?.isDemo && <strong className="demo-badge">DEMO MODE</strong>}
      </div>
      <Feedback error={error} ok={ok} />
      {user?.isDemo && <div className="msg error" role="note">DEMO DATA — NOT REAL COMPANY RECORDS</div>}
      <section className="admin-grid">
        <form className="card" onSubmit={saveUser}>
          <h2>Create user</h2>
          <div className="field"><label htmlFor="admin-user-name">Name</label><input id="admin-user-name" required value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-email">Email</label><input id="admin-user-email" type="email" required value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-password">Temporary password (12+ characters)</label><input id="admin-user-password" type="password" minLength="12" required value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} /></div>
          <div className="field"><label htmlFor="admin-user-roles">Roles</label><select id="admin-user-roles" multiple required value={userForm.roleIds} onChange={setRoleIds}>{roles.map((role) => <option key={role._id} value={role._id}>{role.name}</option>)}</select></div>
          <div className="field"><label htmlFor="admin-user-department">Department</label><select id="admin-user-department" value={userForm.departmentId} onChange={(e) => setUserForm({ ...userForm, departmentId: e.target.value })}><option value="">Unassigned</option>{departments.map((department) => <option key={department._id} value={department._id}>{department.name}</option>)}</select></div>
          <div className="field"><label htmlFor="admin-user-skills">Work skills (comma separated)</label><input id="admin-user-skills" value={userForm.workSkillsText} onChange={(e) => setUserForm({ ...userForm, workSkillsText: e.target.value })} placeholder="Pipeline inspection, installation" /></div>
          <div className="field"><label htmlFor="admin-user-availability">Work availability</label><select id="admin-user-availability" value={userForm.workerStatus} onChange={(e) => setUserForm({ ...userForm, workerStatus: e.target.value })}>{['available', 'busy', 'unavailable'].map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
          <div className="field"><label htmlFor="admin-user-capacity">Maximum open work orders</label><input id="admin-user-capacity" type="number" min="1" max="100" step="1" required value={userForm.maxOpenWorkOrders} onChange={(e) => setUserForm({ ...userForm, maxOpenWorkOrders: e.target.value })} /></div>
          <button className="btn accent">Create user</button>
        </form>

        <form className="card" onSubmit={saveDepartment}>
          <h2>Add department</h2>
          <div className="field"><label htmlFor="department-name">Name</label><input id="department-name" required value={departmentForm.name} onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="department-code">Code</label><input id="department-code" required value={departmentForm.code} onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value })} /></div>
          <div className="field"><label htmlFor="department-location">Location</label><input id="department-location" value={departmentForm.location} onChange={(e) => setDepartmentForm({ ...departmentForm, location: e.target.value })} /></div>
          <button className="btn accent">Create department</button>
          <h3>Departments</h3>
          {departments.length ? <ul className="admin-list">{departments.map((department) => <li key={department._id}>{department.name} <span>{department.code}</span></li>)}</ul> : <div className="empty">No departments yet.</div>}
        </form>
      </section>

      <form className="card" onSubmit={saveRole}>
        <div className="row admin-title"><h2>{editingRole ? 'Edit role' : 'Create role'}</h2>{editingRole && <button className="btn ghost" type="button" onClick={() => { setEditingRole(''); setRoleForm(EMPTY_ROLE); }}>Cancel</button>}</div>
        <div className="grid2">
          <div className="field"><label htmlFor="role-name">Role name</label><input id="role-name" required value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="role-key">Role key</label><input id="role-key" required pattern="[a-z][a-z0-9_]*" value={roleForm.key} onChange={(e) => setRoleForm({ ...roleForm, key: e.target.value })} /></div>
          <div className="field"><label htmlFor="role-dashboard">Dashboard key</label><input id="role-dashboard" value={roleForm.dashboardKey} onChange={(e) => setRoleForm({ ...roleForm, dashboardKey: e.target.value })} /></div>
          <div className="field"><label htmlFor="role-description">Description</label><input id="role-description" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} /></div>
          <div className="field"><label htmlFor="role-data-scope">Data scope</label><select id="role-data-scope" value={roleForm.dataScope} onChange={(e) => setRoleForm({ ...roleForm, dataScope: e.target.value })}>{['company', 'department', 'project', 'assigned', 'own'].map((dataScope) => <option key={dataScope} value={dataScope}>{dataScope}</option>)}</select></div>
        </div>
        <h3>Permissions</h3>
        <div className="permission-grid">{permissions.map((permission) => <label key={permission.key}>
          <input type="checkbox" checked={roleForm.permissions.includes(permission.key)} onChange={() => togglePermission(permission.key)} />
          <span><strong>{permission.label}</strong><small>{permission.key}</small></span>
        </label>)}</div>
        <button className="btn accent">{editingRole ? 'Save role' : 'Create role'}</button>
      </form>

      <div className="card"><h2>Roles</h2>{roles.length ? <ul className="admin-list">{roles.map((role) => (
        <li key={role._id}><span><strong>{role.name}</strong><small>{role.permissions?.length || 0} permissions</small></span>
          <button className="btn ghost" onClick={() => editRole(role)}>Edit</button></li>
      ))}</ul> : <div className="empty">No roles configured.</div>}</div>
      {profileUser && <form className="card" onSubmit={saveWorkerProfile}>
        <div className="row admin-title"><h2>Work profile · {profileUser.name}</h2><button className="btn ghost" type="button" onClick={() => setProfileUser(null)}>Cancel</button></div>
        <div className="grid2">
          <div className="field"><label htmlFor="profile-skills">Work skills (comma separated)</label><input id="profile-skills" value={profileForm.workSkillsText} onChange={(e) => setProfileForm({ ...profileForm, workSkillsText: e.target.value })} /></div>
          <div className="field"><label htmlFor="profile-availability">Work availability</label><select id="profile-availability" value={profileForm.workerStatus} onChange={(e) => setProfileForm({ ...profileForm, workerStatus: e.target.value })}>{['available', 'busy', 'unavailable'].map((status) => <option key={status} value={status}>{status}</option>)}</select></div>
          <div className="field"><label htmlFor="profile-capacity">Maximum open work orders</label><input id="profile-capacity" type="number" min="1" max="100" step="1" required value={profileForm.maxOpenWorkOrders} onChange={(e) => setProfileForm({ ...profileForm, maxOpenWorkOrders: e.target.value })} /></div>
        </div>
        <button className="btn accent">Save work profile</button>
      </form>}
      <div className="card"><h2>Employees</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Roles</th><th>Work profile</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{users.map((item) => <tr key={item._id}><td>{item.name}</td><td>{item.email}</td><td>{item.departmentId?.name || '—'}</td>
          <td>{(item.roles || []).map((role) => role?.name).filter(Boolean).join(', ') || item.roleId?.name || '—'}</td>
          <td><Status value={item.workerStatus || 'available'} /><small>{(item.workSkills || []).join(', ') || 'No skills recorded'} · capacity {item.maxOpenWorkOrders || 5}</small></td>
          <td><Status value={item.status} /></td><td><div className="row">
            {can('users.update') && <button className="btn ghost" onClick={() => editWorkerProfile(item)}>Work profile</button>}
            <button className="btn ghost" disabled={item._id === user.id} onClick={() => changeUserStatus(item)}>{item.status === 'active' ? 'Deactivate' : 'Activate'}</button>
          </div></td></tr>)}</tbody>
      </table></div></div>
    </>
  );
}
