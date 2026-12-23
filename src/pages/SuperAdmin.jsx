import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback, Status } from '../components/Status';
import './AdminPanels.css';

const EMPTY_COMPANY = { name: '', slug: '', adminName: '', adminEmail: '', adminPassword: '' };
const EMPTY_PLATFORM_USER = { name: '', email: '', password: '', roleIds: [] };
const EMPTY_ROLE = { name: '', key: '', dashboardKey: 'super-admin', description: '', permissions: [] };

export default function SuperAdmin() {
  const { can } = useAuth();
  const authorized = can('platform.companies.view');
  const [dashboard, setDashboard] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [auditRows, setAuditRows] = useState([]);
  const [companyForm, setCompanyForm] = useState(EMPTY_COMPANY);
  const [userForm, setUserForm] = useState(EMPTY_PLATFORM_USER);
  const [roleForm, setRoleForm] = useState(EMPTY_ROLE);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const load = useCallback(async () => {
    const [dashboardResult, companyResult, userResult, roleResult, permissionResult, auditResult] = await Promise.all([
      api.get('/platform/dashboard'), api.get('/platform/companies'), api.get('/platform/users'),
      api.get('/platform/roles'), api.get('/platform/permissions'), api.get('/platform/audit'),
    ]);
    return {
      dashboard: dashboardResult.data, companies: companyResult.data, users: userResult.data,
      roles: roleResult.data, permissions: permissionResult.data.filter((item) => item.scope === 'global'),
      auditRows: auditResult.data,
    };
  }, []);
  const applyLoad = (result) => {
    setDashboard(result.dashboard); setCompanies(result.companies); setUsers(result.users);
    setRoles(result.roles); setPermissions(result.permissions); setAuditRows(result.auditRows);
  };

  useEffect(() => {
    if (!authorized) return undefined;
    let active = true;
    load().then((result) => { if (active) applyLoad(result); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [authorized, load]);
  const createCompany = async (event) => {
    event.preventDefault(); setError(''); setOk('');
    try {
      await api.post('/platform/companies', companyForm);
      setCompanyForm(EMPTY_COMPANY); setOk('Company and first Company Admin created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const changeCompanyStatus = async (item) => {
    const status = item.status === 'active' ? 'suspended' : 'active';
    setError(''); setOk('');
    try {
      await api.patch(`/platform/companies/${item._id}/status`, { status });
      setOk(`Company ${status}.`); applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const createPlatformUser = async (event) => {
    event.preventDefault(); setError(''); setOk('');
    try {
      await api.post('/platform/users', userForm);
      setUserForm(EMPTY_PLATFORM_USER); setOk('Platform user created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const createPlatformRole = async (event) => {
    event.preventDefault(); setError(''); setOk('');
    try {
      await api.post('/platform/roles', roleForm);
      setRoleForm(EMPTY_ROLE); setOk('Platform role created.');
      applyLoad(await load());
    } catch (cause) { setError(errMsg(cause)); }
  };
  const setRoleIds = (event) => setUserForm((current) => ({
    ...current, roleIds: [...event.target.selectedOptions].map((option) => option.value),
  }));
  const togglePermission = (key) => setRoleForm((current) => ({
    ...current,
    permissions: current.permissions.includes(key)
      ? current.permissions.filter((permission) => permission !== key)
      : [...current.permissions, key],
  }));

  if (!authorized) return <Feedback error="This page is limited to authorized platform administrators." />;
  if (!dashboard) return error ? <Feedback error={error} /> : <div className="loading">Loading platform administration…</div>;
  return (
    <>
      <div className="row dashboard-heading"><div><h1>Super Admin</h1><p>Platform-wide administration. Company records remain tenant-isolated.</p></div><strong className="demo-badge">PLATFORM SCOPE</strong></div>
      <Feedback error={error} ok={ok} />
      <div className="tiles">{[
        ['companies', 'Companies'], ['activeCompanies', 'Active companies'],
        ['users', 'Users'], ['activeUsers', 'Active users'], ['platformRoles', 'Platform roles'],
      ].map(([key, label]) => <div className="card tile" key={key}><strong>{dashboard[key] || 0}</strong><span>{label}</span></div>)}</div>

      <section className="admin-grid">
        <form className="card" onSubmit={createCompany}>
          <h2>Register company</h2>
          <div className="field"><label htmlFor="company-name">Company name</label><input id="company-name" required value={companyForm.name} onChange={(e) => {
            const name = e.target.value;
            setCompanyForm({ ...companyForm, name, slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') });
          }} /></div>
          <div className="field"><label htmlFor="company-slug">Company URL key</label><input id="company-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={companyForm.slug} onChange={(e) => setCompanyForm({ ...companyForm, slug: e.target.value })} /></div>
          <div className="field"><label htmlFor="company-admin-name">First Company Admin</label><input id="company-admin-name" required value={companyForm.adminName} onChange={(e) => setCompanyForm({ ...companyForm, adminName: e.target.value })} /></div>
          <div className="field"><label htmlFor="company-admin-email">Admin email</label><input id="company-admin-email" type="email" required value={companyForm.adminEmail} onChange={(e) => setCompanyForm({ ...companyForm, adminEmail: e.target.value })} /></div>
          <div className="field"><label htmlFor="company-admin-password">Temporary password (12+ characters)</label><input id="company-admin-password" type="password" minLength="12" required value={companyForm.adminPassword} onChange={(e) => setCompanyForm({ ...companyForm, adminPassword: e.target.value })} /></div>
          <button className="btn accent">Register company</button>
        </form>

        <form className="card" onSubmit={createPlatformUser}>
          <h2>Create platform user</h2>
          <div className="field"><label htmlFor="platform-user-name">Name</label><input id="platform-user-name" required value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="platform-user-email">Email</label><input id="platform-user-email" type="email" required value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} /></div>
          <div className="field"><label htmlFor="platform-user-password">Temporary password</label><input id="platform-user-password" type="password" minLength="12" required value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} /></div>
          <div className="field"><label htmlFor="platform-user-roles">Platform roles</label><select id="platform-user-roles" multiple required value={userForm.roleIds} onChange={setRoleIds}>{roles.map((role) => <option key={role._id} value={role._id}>{role.name}</option>)}</select></div>
          <button className="btn accent">Create platform user</button>
        </form>
      </section>

      <form className="card" onSubmit={createPlatformRole}>
        <h2>Create platform role</h2>
        <div className="grid2">
          <div className="field"><label htmlFor="platform-role-name">Name</label><input id="platform-role-name" required value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="platform-role-key">Role key</label><input id="platform-role-key" required pattern="[a-z][a-z0-9_]*" value={roleForm.key} onChange={(e) => setRoleForm({ ...roleForm, key: e.target.value })} /></div>
          <div className="field"><label htmlFor="platform-role-description">Description</label><input id="platform-role-description" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} /></div>
        </div>
        <h3>Platform permissions</h3>
        <div className="permission-grid">{permissions.map((permission) => <label key={permission.key}>
          <input type="checkbox" checked={roleForm.permissions.includes(permission.key)} onChange={() => togglePermission(permission.key)} />
          <span><strong>{permission.label}</strong><small>{permission.key}</small></span>
        </label>)}</div>
        <button className="btn accent">Create platform role</button>
      </form>

      <div className="card"><h2>Companies</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Slug</th><th>Users</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{companies.map((item) => <tr key={item._id}><td>{item.name}{item.isDemo && <small className="demo-row">Demo</small>}</td><td>{item.slug || '—'}</td><td>{item.userCount}</td><td><Status value={item.status} /></td>
          <td><button className="btn ghost" onClick={() => changeCompanyStatus(item)}>{item.status === 'active' ? 'Suspend' : 'Activate'}</button></td></tr>)}</tbody>
      </table></div></div>
      <div className="card"><h2>Platform users</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Status</th><th>Last login</th></tr></thead>
        <tbody>{users.map((item) => <tr key={item._id}><td>{item.name}{item.isDemo && <small className="demo-row">Demo</small>}</td><td>{item.email}</td><td>{item.companyId?.name || 'Platform'}</td><td><Status value={item.status} /></td><td>{item.lastLoginAt ? new Date(item.lastLoginAt).toLocaleString() : '—'}</td></tr>)}</tbody>
      </table></div></div>
      <div className="card"><h2>Recent platform audit</h2>{auditRows.length ? <ul className="activity-list">{auditRows.slice(0, 10).map((item) => <li key={item._id}><strong>{item.action}</strong><span>{item.userId?.name || 'System'} · {new Date(item.createdAt).toLocaleString()}</span></li>)}</ul> : <div className="empty">No audit activity yet.</div>}</div>
    </>
  );
}
