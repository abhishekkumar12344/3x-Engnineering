import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import DataTable from '../components/DataTable';
import { Feedback, Status } from '../components/Status';
import './Operations.css';

const baseConfigs = {
  requests: {
    title: 'Customer service requests', endpoint: '/operations/requests',
    view: 'customerRequests.view', create: 'customerRequests.create',
    fields: [
      ['title', 'Request title', 'text', true], ['description', 'What do you need?', 'textarea', true],
      ['urgency', 'Urgency', 'select', true, ['low', 'normal', 'high', 'emergency']],
      ['customerId', 'Customer', 'customer', true], ['assetId', 'Related asset', 'asset'],
      ['location', 'Site/location', 'text'], ['preferredStart', 'Preferred date', 'datetime-local'],
    ],
    columns: [
      { label: 'Request', render: (r) => <><strong>{r.requestNumber}</strong><small>{r.title}</small></> },
      { label: 'Customer', render: (r) => r.customerId?.name || '—' },
      { label: 'Urgency', key: 'urgency' }, { label: 'Status', render: (r) => <Status value={r.status} /> },
    ],
  },
  projects: {
    title: 'Projects and task tracking', endpoint: '/operations/projects',
    view: 'projects.view', create: 'projects.create',
    fields: [
      ['projectCode', 'Project code', 'text', true], ['title', 'Project name', 'text', true],
      ['customerId', 'Customer', 'customer', true], ['startDate', 'Start date', 'date'],
      ['endDate', 'Target end date', 'date'], ['budgetDollars', 'Budget (demo value)', 'number'],
      ['locationLat', 'Latitude', 'number'], ['locationLng', 'Longitude', 'number'],
      ['locationDescription', 'Site description', 'text'],
    ],
    columns: [
      { label: 'Project', render: (r) => <><strong>{r.projectCode}</strong><small>{r.title}</small></> },
      { label: 'Customer', render: (r) => r.customerId?.name || '—' },
      { label: 'Progress', render: (r) => `${r.progress || 0}%` },
      { label: 'Status', render: (r) => <Status value={r.status} /> },
    ],
  },
  'work-orders': {
    title: 'Field service work orders', endpoint: '/operations/work-orders',
    view: 'workOrders.view', create: 'workOrders.create',
    fields: [
      ['title', 'Work order', 'text', true], ['customerId', 'Customer', 'customer', true],
      ['assetId', 'Pipeline asset', 'asset', true], ['projectId', 'Project', 'project'],
      ['description', 'Work description', 'textarea'], ['requiredSkillsText', 'Required skills (comma separated)', 'text'],
      ['priority', 'Priority', 'select', true, ['low', 'normal', 'high', 'urgent']],
      ['scheduledStart', 'Scheduled start', 'datetime-local'], ['scheduledEnd', 'Scheduled end', 'datetime-local'],
    ],
    columns: [
      { label: 'Order', render: (r) => <><strong>{r.orderNumber}</strong><small>{r.title}</small></> },
      { label: 'Customer / asset', render: (r) => <>{r.customerId?.name || '—'}<small>{r.assetId?.assetCode || '—'}</small></> },
      { label: 'Assigned worker', render: (r) => r.assignedTo?.name || 'Unassigned' },
      { label: 'Priority', key: 'priority' }, { label: 'Status', render: (r) => <Status value={r.status} /> },
    ],
  },
  inventory: {
    title: 'Inventory movements', endpoint: '/operations/inventory/movements',
    view: 'inventory.movements.view', create: 'inventory.movements.create',
    fields: [
      ['batchId', 'Released material batch', 'batch', true],
      ['type', 'Movement', 'select', true, ['receive', 'issue', 'return', 'adjustment_in', 'adjustment_out']],
      ['quantity', 'Quantity', 'number', true], ['warehouse', 'Warehouse', 'text', true],
      ['workOrderId', 'Work order', 'workOrder'], ['reason', 'Reason', 'text', true],
    ],
    columns: [
      { label: 'Movement', render: (r) => <><strong>{r.movementNumber}</strong><small>{r.type.replace(/_/g, ' ')}</small></> },
      { label: 'Batch', render: (r) => r.batchId?.batchNumber || '—' },
      { label: 'Quantity', key: 'quantity' }, { label: 'Warehouse', key: 'warehouse' },
      { label: 'Recorded by', render: (r) => r.createdBy?.name || '—' },
    ],
  },
  quality: {
    title: 'Quality inspections', endpoint: '/operations/inspections',
    view: 'quality.inspections.view', create: 'quality.inspections.create',
    fields: [
      ['assetId', 'Asset inspected', 'asset', true], ['workOrderId', 'Work order', 'workOrder'],
      ['checkResult', 'Site record result', 'select', true, ['pass', 'fail', 'not_applicable']],
      ['findings', 'Inspection notes', 'textarea'],
    ],
    columns: [
      { label: 'Inspection', render: (r) => <><strong>{r.inspectionNumber}</strong><small>{r.assetId?.assetCode || '—'}</small></> },
      { label: 'Inspector', render: (r) => r.inspectorId?.name || '—' },
      { label: 'Checklist', render: (r) => r.checklist?.map((item) => `${item.label}: ${item.result}`).join('; ') },
      { label: 'Status', render: (r) => <Status value={r.status} /> },
    ],
  },
  support: {
    title: 'Customer support and warranty', endpoint: '/operations/support/tickets',
    view: 'support.tickets.view', create: 'support.tickets.create',
    fields: [
      ['subject', 'Subject', 'text', true], ['description', 'Description', 'textarea', true],
      ['customerId', 'Customer', 'customer', true], ['category', 'Category', 'select', true, ['technical', 'warranty', 'complaint', 'general']],
      ['priority', 'Priority', 'select', true, ['low', 'normal', 'high', 'urgent']],
    ],
    columns: [
      { label: 'Case', render: (r) => <><strong>{r.ticketNumber || r.claimNumber}</strong><small>{r.subject || r.description}</small></> },
      { label: 'Customer', render: (r) => r.customerId?.name || '—' },
      { label: 'Category', render: (r) => r.category || 'Warranty claim' },
      { label: 'Status', render: (r) => <Status value={r.status} /> },
    ],
  },
  notifications: {
    title: 'Notifications', endpoint: '/operations/notifications', view: 'notifications.view',
    columns: [
      { label: 'Notification', render: (r) => <><strong>{r.title}</strong><small>{r.message}</small></> },
      { label: 'Type', render: (r) => r.category.replace(/_/g, ' ') },
      { label: 'Received', render: (r) => new Date(r.createdAt).toLocaleString() },
      { label: 'Status', render: (r) => <Status value={r.readAt ? 'read' : 'unread'} /> },
    ],
  },
};

const clean = (data) => Object.fromEntries(Object.entries(data).filter(([, value]) => value !== '' && value !== undefined));
const requestDecisionNote = (decision) => {
  const note = window.prompt(decision === 'rejected' ? 'Reason for rejecting this request:' : 'Optional triage note:');
  if (note === null || (decision === 'rejected' && !note.trim())) return null;
  return note.trim();
};
const warrantyDecisionNote = (decision) => {
  const note = window.prompt(`Record the reason for ${decision === 'approved' ? 'approving' : 'rejecting'} this claim:`);
  return note?.trim().length >= 3 ? note.trim() : null;
};

export default function Operations({ kind }) {
  const { user, can } = useAuth();
  const cfg = baseConfigs[kind];
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({});
  const [customers, setCustomers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [batches, setBatches] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [supportMode, setSupportMode] = useState(() => (
    (user?.permissions || []).some((permission) => ['support.tickets.view', 'support.tickets.create'].includes(permission))
      ? 'tickets' : 'claims'
  ));
  const [candidateOrder, setCandidateOrder] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [taskProject, setTaskProject] = useState(null);
  const [taskRows, setTaskRows] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [resolutionTicket, setResolutionTicket] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [conversionRequest, setConversionRequest] = useState(null);
  const [conversionAssetId, setConversionAssetId] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const permissionsKey = (user?.permissions || []).join('|');

  const endpoint = kind === 'support' && supportMode === 'claims'
    ? '/operations/warranty-claims' : cfg.endpoint;
  const viewPermission = kind === 'support' && supportMode === 'claims' ? 'warranty.claims.view' : cfg.view;
  const hasListAccess = (user?.permissions || []).includes(viewPermission);
  const refresh = useCallback(async () => {
    if (!hasListAccess) return;
    const result = await api.get(endpoint);
    setRows(result.data);
  }, [endpoint, hasListAccess]);

  useEffect(() => {
    if (!hasListAccess) return undefined;
    let active = true;
    api.get(endpoint).then((result) => { if (active) setRows(result.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [endpoint, hasListAccess]);

  useEffect(() => {
    let active = true;
    const perms = new Set(permissionsKey.split('|'));
    const tasks = [];
    if (['requests', 'projects', 'work-orders', 'support'].includes(kind)
      && (perms.has('customers.view') || perms.has('customerRequests.create')
        || perms.has('support.tickets.create') || perms.has('warranty.claims.create'))) {
      tasks.push(api.get('/operations/request-customers').then((r) => { if (active) setCustomers(r.data); }));
    }
    if ((perms.has('assets.view') || perms.has('customerRequests.create')
      || perms.has('support.tickets.create') || perms.has('warranty.claims.create'))
      && ['requests', 'work-orders', 'quality', 'support'].includes(kind)) {
      const customerQuery = user?.customerId ? `?customerId=${user.customerId}` : '';
      tasks.push(api.get(`/operations/request-assets${customerQuery}`).then((r) => { if (active) setAssets(r.data); }));
    }
    if (perms.has('batches.view') && kind === 'inventory') {
      tasks.push(api.get('/batches').then((r) => { if (active) setBatches(r.data.filter((item) => item.qcStatus === 'released')); }));
    }
    if (perms.has('projects.view') && kind === 'work-orders') {
      tasks.push(api.get('/operations/projects').then((r) => { if (active) setProjects(r.data); }));
    }
    if (perms.has('workOrders.view') && ['inventory', 'quality'].includes(kind)) {
      tasks.push(api.get('/operations/work-orders').then((r) => { if (active) setWorkOrders(r.data); }));
    }
    Promise.all(tasks).catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [kind, permissionsKey, user?.customerId]);

  const execute = async (action, successMessage) => {
    setError(''); setOk('');
    try {
      await action();
      setOk(successMessage);
      await refresh();
    } catch (cause) { setError(errMsg(cause)); }
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = clean(form);
    if (kind === 'projects') {
      if (payload.budgetDollars !== undefined) payload.budgetCents = Math.round(Number(payload.budgetDollars) * 100);
      delete payload.budgetDollars;
      const hasLatitude = payload.locationLat !== undefined;
      const hasLongitude = payload.locationLng !== undefined;
      if (hasLatitude !== hasLongitude) {
        setError('Enter both latitude and longitude to add a project location.');
        return;
      }
      if (hasLatitude) {
        payload.location = {
          lat: Number(payload.locationLat), lng: Number(payload.locationLng),
          ...(payload.locationDescription ? { description: payload.locationDescription } : {}),
        };
      }
      delete payload.locationLat; delete payload.locationLng; delete payload.locationDescription;
    }
    if (kind === 'work-orders') {
      payload.requiredSkills = (payload.requiredSkillsText || '').split(',').map((x) => x.trim()).filter(Boolean);
      delete payload.requiredSkillsText;
    }
    if (kind === 'inventory') payload.quantity = Number(payload.quantity);
    if (kind === 'quality') {
      payload.checklist = [{ key: 'site-record', label: 'Site record checked', result: payload.checkResult }];
      delete payload.checkResult;
    }
    const destination = kind === 'support' && supportMode === 'claims'
      ? '/operations/warranty-claims' : cfg.endpoint;
    await execute(async () => {
      await api.post(destination, payload);
      setForm({});
    }, 'Record saved.');
  };

  const fieldOptions = (type) => ({
    customer: customers.map((item) => [item._id, item.name]),
    asset: assets.map((item) => [item._id, `${item.assetCode} — ${item.customerId?.name || ''}`]),
    batch: batches.map((item) => [item._id, `${item.batchNumber} — ${item.product} (${item.quantity} ${item.unit || ''})`]),
    project: projects.map((item) => [item._id, `${item.projectCode} — ${item.title}`]),
    workOrder: workOrders.map((item) => [item._id, `${item.orderNumber} — ${item.title}`]),
  }[type] || []);

  const renderField = ([key, label, type, required, choices = []]) => {
    if (key === 'customerId' && user?.customerId) return null;
    const value = form[key] || '';
    const change = (event) => {
      const nextValue = event.target.value;
      setForm((current) => ({ ...current, [key]: nextValue }));
      if (key === 'customerId' && nextValue) {
        api.get('/operations/request-assets', { params: { customerId: nextValue } })
          .then((result) => setAssets(result.data))
          .catch((cause) => setError(errMsg(cause)));
      }
    };
    if (type === 'textarea') return <div className="field" key={key}><label htmlFor={`op-${key}`}>{label}</label><textarea id={`op-${key}`} required={required} rows="3" value={value} onChange={change} /></div>;
    if (type === 'select' || ['customer', 'asset', 'batch', 'project', 'workOrder'].includes(type)) {
      const options = type === 'select' ? choices.map((item) => [item, item.replace(/_/g, ' ')]) : fieldOptions(type);
      return <div className="field" key={key}><label htmlFor={`op-${key}`}>{label}</label>
        <select id={`op-${key}`} required={required} value={value} onChange={change}>
          <option value="">Select…</option>{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>;
    }
    return <div className="field" key={key}><label htmlFor={`op-${key}`}>{label}</label>
      <input id={`op-${key}`} type={type} required={required}
        min={key === 'locationLat' ? '-90' : key === 'locationLng' ? '-180' : type === 'number' ? '0' : undefined}
        max={key === 'locationLat' ? '90' : key === 'locationLng' ? '180' : undefined}
        step={key === 'locationLat' || key === 'locationLng' ? 'any' : undefined}
        value={value} onChange={change} />
    </div>;
  };

  const loadCandidates = (order) => execute(async () => {
    const result = await api.get(`${cfg.endpoint}/${order._id}/assignment-candidates`);
    setCandidateOrder(order); setCandidates(result.data);
  }, 'Eligible workers loaded.');
  const convertRequest = (row, assetId) => execute(async () => {
    await api.post(`${cfg.endpoint}/${row._id}/convert`, assetId ? { assetId } : {});
    setConversionRequest(null); setConversionAssetId('');
  }, 'Work order created.');
  const openTasks = async (project) => {
    setError('');
    try {
      const result = await api.get(`${cfg.endpoint}/${project._id}/tasks`);
      setTaskProject(project);
      setTaskRows(result.data);
    } catch (cause) { setError(errMsg(cause)); }
  };
  const columns = [...cfg.columns];
    if (kind === 'requests' && can('customerRequests.manage')) {
      columns.push({ label: 'Triage', render: (row) => row.status === 'submitted' || row.status === 'triaged'
        ? <span className="row"><button className="btn" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/decision`, { decision: 'accepted' }), 'Request accepted.')}>Accept</button>
          <button className="btn ghost" onClick={() => {
            const note = requestDecisionNote('rejected');
            if (note) execute(() => api.post(`${cfg.endpoint}/${row._id}/decision`, { decision: 'rejected', note }), 'Request rejected.');
          }}>Reject</button></span>
        : row.status === 'accepted' && can('workOrders.create')
          ? row.assetId
            ? <button className="btn accent" onClick={() => convertRequest(row)}>Create work order</button>
            : <button className="btn accent" onClick={() => { setConversionRequest(row); setConversionAssetId(''); }}>Select asset & create work order</button>
          : '—' });
    }
    if (kind === 'projects' && can('projects.tasks.manage')) {
      columns.push({ label: 'Tasks', render: (row) => <button className="btn ghost" onClick={() => openTasks(row)}>Manage tasks</button> });
    }
    if (kind === 'work-orders') {
      columns.push({ label: 'Assignment', render: (row) => can('workOrders.assign') && row.status !== 'completed'
        ? <button className="btn ghost" onClick={() => loadCandidates(row)}>Recommend workers</button>
        : row.assignedTo && row.assignedTo._id === user?.id && row.status === 'scheduled'
          ? <button className="btn" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/accept`), 'Assignment accepted.')}>Accept assignment</button>
          : '—' });
      columns.push({ label: 'Update', render: (row) => row.status === 'scheduled'
        && row.assignmentAcceptedAt && row.assignedTo?._id === user?.id
        ? <button className="btn" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/status`, { status: 'in_progress' }), 'Work started.')}>Start work</button>
        : row.status === 'in_progress' && row.assignedTo?._id === user?.id
          ? <button className="btn" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/status`, { status: 'awaiting_review' }), 'Sent for review.')}>Request completion</button>
          : row.status === 'awaiting_review' && can('workOrders.assign')
          ? <button className="btn accent" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/status`, { status: 'completed' }), 'Work order completed.')}>Approve completion</button>
          : '—' });
    }
    if (kind === 'quality') {
      columns.push({ label: 'Workflow', render: (row) => row.status === 'draft' && row.inspectorId?._id === user?.id
        && can('quality.inspections.submit')
        ? <button className="btn" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/submit`), 'Inspection submitted.')}>Submit</button>
        : row.status === 'submitted' && can('quality.inspections.review') && row.inspectorId?._id !== user?.id
          ? <span className="row"><button className="btn accent" disabled={row.checklist.some((item) => item.result === 'fail')} onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/review`, { decision: 'passed' }), 'Inspection passed.')}>Pass</button>
            <button className="btn ghost" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/review`, {
              decision: 'failed', findings: row.findings || 'Failed checklist item requires corrective action.',
            }), 'Inspection failed.')}>Fail</button></span>
          : '—' });
    }
    if (kind === 'support' && supportMode === 'claims' && can('warranty.claims.manage')) {
      columns.push({ label: 'Review', render: (row) => ['submitted', 'under_review'].includes(row.status)
        ? <span className="row"><button className="btn accent" onClick={() => {
          const note = warrantyDecisionNote('approved');
          if (note) execute(() => api.post(`${endpoint}/${row._id}/decision`, { decision: 'approved', note }), 'Claim approved.');
        }}>Approve</button>
          <button className="btn ghost" onClick={() => {
            const note = warrantyDecisionNote('rejected');
            if (note) execute(() => api.post(`${endpoint}/${row._id}/decision`, { decision: 'rejected', note }), 'Claim rejected.');
          }}>Reject</button></span>
        : '—' });
    }
    if (kind === 'support' && supportMode === 'tickets' && can('support.tickets.manage')) {
      columns.push({ label: 'Assigned to', render: (row) => row.assignedTo?.name || 'Unassigned' });
      columns.push({ label: 'Workflow', render: (row) => <span className="row">
        {!row.assignedTo && <button className="btn ghost" onClick={() => execute(() => api.patch(`${endpoint}/${row._id}`, {
          status: row.status, assignedTo: user.id,
        }), 'Support case assigned to you.')}>Assign to me</button>}
        {row.status === 'open' && <button className="btn" onClick={() => execute(() => api.patch(`${endpoint}/${row._id}`, {
          status: 'in_progress',
        }), 'Support case started.')}>Start</button>}
        {row.status === 'waiting_customer' && <button className="btn" onClick={() => execute(() => api.patch(`${endpoint}/${row._id}`, {
          status: 'in_progress',
        }), 'Support case resumed.')}>Resume</button>}
        {row.status === 'in_progress' && <button className="btn accent" onClick={() => {
          setResolutionTicket(row); setResolutionText('');
        }}>Resolve</button>}
        {row.status === 'resolved' && <button className="btn ghost" onClick={() => execute(() => api.patch(`${endpoint}/${row._id}`, {
          status: 'closed',
        }), 'Support case closed.')}>Close</button>}
        {row.status === 'closed' && '—'}
      </span> });
    }
    if (kind === 'notifications') {
      columns.push({ label: 'Action', render: (row) => row.readAt
        ? 'Read' : <button className="btn ghost" onClick={() => execute(() => api.post(`${cfg.endpoint}/${row._id}/read`), 'Notification marked read.')}>Mark read</button> });
    }

  if (!cfg) return <Feedback error="This operations page is unavailable." />;
  const canCreate = kind === 'support' && supportMode === 'claims' ? can('warranty.claims.create') : can(cfg.create);
  const isCustomerSupport = kind === 'support';
  const formFields = kind === 'support' && supportMode === 'claims'
    ? [['customerId', 'Customer', 'customer', true], ['assetId', 'Related asset', 'asset'], ['description', 'Claim details', 'textarea', true]]
    : cfg.fields;

  return (
    <div className="operations-page">
      <div className="row dashboard-heading">
        <div><h1>{cfg.title}</h1><p>Operational records are tenant-scoped and every action is recorded.</p></div>
        {user?.isDemo && <strong className="demo-badge">DEMO MODE</strong>}
      </div>
      {user?.isDemo && <div className="demo-banner" role="note">DEMO DATA — NOT REAL COMPANY RECORDS</div>}
      <Feedback error={error} ok={ok} />
      {isCustomerSupport && <div className="row ops-tabs" role="tablist">
        {(can('support.tickets.view') || can('support.tickets.create')) && <button className={`btn ${supportMode === 'tickets' ? 'accent' : 'ghost'}`} onClick={() => { setSupportMode('tickets'); setRows(null); }}>Support tickets</button>}
        {(can('warranty.claims.view') || can('warranty.claims.create')) && <button className={`btn ${supportMode === 'claims' ? 'accent' : 'ghost'}`} onClick={() => { setSupportMode('claims'); setRows(null); }}>Warranty claims</button>}
      </div>}
      {kind === 'projects' && taskProject && <section className="card">
        <div className="row ops-list-heading"><div><h2>{taskProject.projectCode} tasks</h2><small>{taskProject.title}</small></div>
          <button className="btn ghost" onClick={() => setTaskProject(null)}>Close</button></div>
        {can('projects.tasks.manage') && <form className="row task-create" onSubmit={async (event) => {
          event.preventDefault();
          setError('');
          try {
            await api.post(`${cfg.endpoint}/${taskProject._id}/tasks`, { title: taskTitle });
            setTaskTitle('');
            const result = await api.get(`${cfg.endpoint}/${taskProject._id}/tasks`);
            setTaskRows(result.data);
            await refresh();
          } catch (cause) { setError(errMsg(cause)); }
        }}>
          <input aria-label="New project task" required minLength="3" maxLength="160" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="New task title" />
          <button className="btn accent">Add task</button>
        </form>}
        {!taskRows.length ? <div className="empty">No project tasks have been added.</div> : <ul className="ops-tasks">
          {taskRows.map((task) => <li key={task._id}><span><strong>{task.title}</strong><small>{task.status.replace(/_/g, ' ')}{task.assignedTo?.name ? ` · ${task.assignedTo.name}` : ''}</small></span>
            {can('projects.tasks.manage') && !['completed', 'cancelled'].includes(task.status)
              && <button className="btn ghost" onClick={async () => {
                const status = task.status === 'open' || task.status === 'blocked' ? 'in_progress' : 'completed';
                try {
                  await api.patch(`/operations/tasks/${task._id}`, { status });
                  const result = await api.get(`${cfg.endpoint}/${taskProject._id}/tasks`);
                  setTaskRows(result.data);
                  await refresh();
                } catch (cause) { setError(errMsg(cause)); }
              }}>{task.status === 'in_progress' ? 'Complete' : 'Start task'}</button>}
          </li>)}
        </ul>}
      </section>}
      {kind === 'requests' && conversionRequest && <form className="card" onSubmit={(event) => {
        event.preventDefault();
        convertRequest(conversionRequest, conversionAssetId);
      }}>
        <div className="row ops-list-heading"><div><h2>Choose asset for {conversionRequest.requestNumber}</h2><small>{conversionRequest.title}</small></div>
          <button type="button" className="btn ghost" onClick={() => setConversionRequest(null)}>Cancel</button></div>
        <div className="field"><label htmlFor="request-conversion-asset">Asset belonging to {conversionRequest.customerId?.name || 'this customer'}</label>
          <select id="request-conversion-asset" required value={conversionAssetId} onChange={(event) => setConversionAssetId(event.target.value)}>
            <option value="">Select asset…</option>
            {assets.filter((item) => String(item.customerId?._id || item.customerId) === String(conversionRequest.customerId?._id || conversionRequest.customerId))
              .map((item) => <option key={item._id} value={item._id}>{item.assetCode} · {item.category.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        {!assets.some((item) => String(item.customerId?._id || item.customerId) === String(conversionRequest.customerId?._id || conversionRequest.customerId))
          && <div className="empty">No assets are registered for this customer. Add or associate an asset before conversion.</div>}
        <button className="btn accent" disabled={!conversionAssetId}>Create work order</button>
      </form>}
      {resolutionTicket && <form className="card resolution-form" onSubmit={async (event) => {
        event.preventDefault();
        await execute(async () => {
          await api.patch(`${cfg.endpoint}/${resolutionTicket._id}`, { status: 'resolved', resolution: resolutionText });
          setResolutionTicket(null); setResolutionText('');
        }, 'Support case resolved.');
      }}>
        <h2>Resolve {resolutionTicket.ticketNumber}</h2>
        <div className="field"><label htmlFor="resolution-text">Resolution details</label>
          <textarea id="resolution-text" minLength="3" maxLength="5000" required rows="3" value={resolutionText} onChange={(event) => setResolutionText(event.target.value)} />
        </div>
        <div className="row"><button className="btn accent">Save resolution</button>
          <button type="button" className="btn ghost" onClick={() => setResolutionTicket(null)}>Cancel</button></div>
      </form>}
      {canCreate && kind !== 'notifications' && <form className="card ops-form" onSubmit={submit}>
        <h2>{supportMode === 'claims' ? 'Submit warranty claim' : `Create ${cfg.title.toLowerCase()}`}</h2>
        <div className="grid2">{formFields.map(renderField)}</div>
        <button className="btn accent">Save record</button>
      </form>}
      {kind === 'work-orders' && candidateOrder && <section className="card">
        <div className="row"><h2>Worker recommendations — {candidateOrder.orderNumber}</h2>
          <button className="btn ghost" onClick={() => { setCandidateOrder(null); setCandidates([]); }}>Close</button></div>
        {candidates.length ? <ul className="ops-candidates">{candidates.map((candidate) => (
          <li key={candidate.id}><span><strong>{candidate.name}</strong><small>{candidate.skills.join(', ')} · {candidate.openWorkOrders}/{candidate.capacity} open assignments{candidate.eligible ? ` · score ${candidate.score}` : ` · Not eligible: ${candidate.blockedReasons.join(', ')}`}</small>
            {candidate.scheduleConflicts.map((conflict) => <small key={conflict.orderNumber}>{conflict.orderNumber} · {conflict.title} ({new Date(conflict.scheduledStart).toLocaleString()}–{new Date(conflict.scheduledEnd).toLocaleString()})</small>)}</span>
            <button className="btn accent" disabled={!candidate.eligible} onClick={() => execute(async () => {
              await api.post(`${cfg.endpoint}/${candidateOrder._id}/assign`, { userId: candidate.id, note: 'Selected from workload/skill recommendation.' });
              setCandidateOrder(null); setCandidates([]);
            }, 'Worker assigned.')}>Assign</button></li>
        ))}</ul> : <div className="empty">No available workers have field-work permissions.</div>}
      </section>}
      <section className="card">
        <div className="row ops-list-heading"><h2>Records</h2>
          {kind === 'notifications' && <button className="btn ghost" onClick={() => execute(() => api.post(`${cfg.endpoint}/read-all`), 'Notifications marked read.')}>Mark all read</button>}
        </div>
        {!hasListAccess ? <div className="empty">You can create records but do not have permission to browse them.</div>
          : rows === null ? <div className="loading">Loading records…</div>
            : <DataTable columns={columns} rows={rows} empty="No records are available for this account." />}
      </section>
    </div>
  );
}
