import { useCallback, useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback, Status } from '../components/Status';
import {
  cacheWorkOrders, getCachedWorkOrders, getOfflineOperations, markOfflineOperationError,
  queueOfflineOperation, removeOfflineOperation,
} from '../offlineQueue';
import './Enterprise.css';

const when = (value) => value ? new Date(value).toLocaleString() : '—';
const money = (cents) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format((cents || 0) / 100);
const EMPTY_FEATURES = [];

function PageTitle({ title, note }) {
  return <header className="enterprise-heading"><div><h1>{title}</h1><p>{note}</p></div></header>;
}

export function MapPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    let active = true;
    api.get('/enterprise/map').then((response) => { if (active) setData(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, []);

  const points = data ? data.features : EMPTY_FEATURES;
  const bounds = useMemo(() => {
    const coordinates = points.map((feature) => feature.geometry.coordinates);
    if (!coordinates.length) return null;
    const xs = coordinates.map(([x]) => x); const ys = coordinates.map(([, y]) => y);
    const xSpan = Math.max(...xs) - Math.min(...xs) || 0.01;
    const ySpan = Math.max(...ys) - Math.min(...ys) || 0.01;
    return { minX: Math.min(...xs) - xSpan * 0.08, maxX: Math.max(...xs) + xSpan * 0.08,
      minY: Math.min(...ys) - ySpan * 0.08, maxY: Math.max(...ys) + ySpan * 0.08 };
  }, [points]);

  return <div className="enterprise-page">
    <PageTitle title="Project and asset map" note="Tenant-scoped WGS84 locations. No external basemap or location service is contacted." />
    <Feedback error={error} />
    <section className="card geo-card">
      {!points.length || !bounds ? <div className="empty">No records with coordinates are available to map.</div> : <>
        <div className="geo-plot" role="img" aria-label="Coordinate plot of authorized project and asset locations">
          <svg viewBox="0 0 800 440" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((line) => <g key={line}>
              <line x1={line * 200} y1="0" x2={line * 200} y2="440" />
              <line x1="0" y1={line * 110} x2="800" y2={line * 110} />
            </g>)}
            {points.map((feature) => {
              const [lng, lat] = feature.geometry.coordinates;
              const x = 20 + ((lng - bounds.minX) / (bounds.maxX - bounds.minX)) * 760;
              const y = 420 - ((lat - bounds.minY) / (bounds.maxY - bounds.minY)) * 400;
              return <g key={`${feature.properties.kind}-${feature.id}`} className={`geo-point ${feature.properties.kind}`}>
                <circle cx={x} cy={y} r="11" />
                <text x={x + 14} y={y + 4}>{feature.properties.label}</text>
              </g>;
            })}
          </svg>
        </div>
        <div className="geo-legend"><span><i className="asset-dot" /> Assets</span><span><i className="project-dot" /> Projects</span></div>
        <div className="geo-list">{points.map((feature) => <button key={`${feature.properties.kind}-${feature.id}`}
          className={`geo-row ${selected === feature.id ? 'selected' : ''}`} onClick={() => setSelected(feature.id)}>
          <strong>{feature.properties.label}</strong><Status value={feature.properties.status} />
          <small>{feature.properties.kind} · {feature.geometry.coordinates[1].toFixed(5)}, {feature.geometry.coordinates[0].toFixed(5)}</small>
        </button>)}</div>
      </>}
    </section>
  </div>;
}

export function FieldOfflinePage() {
  const { can, user } = useAuth();
  const ownerId = user.id;
  const [orders, setOrders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [note, setNote] = useState('');
  const [includeLocation, setIncludeLocation] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const refreshQueue = useCallback(async () => setQueue(await getOfflineOperations(ownerId)), [ownerId]);
  const refreshOrders = useCallback(async () => {
    try {
      const response = await api.get('/operations/work-orders');
      setOrders(response.data);
      await cacheWorkOrders(ownerId, response.data);
    } catch (cause) {
      const cached = await getCachedWorkOrders(ownerId);
      if (cached.length) {
        setOrders(cached);
        setError(`Showing saved work orders while offline. ${errMsg(cause)}`);
      } else setError(errMsg(cause));
    }
  }, [ownerId]);

  const synchronize = useCallback(async () => {
    if (!navigator.onLine || busy) return;
    setBusy(true);
    let hadErrors = false;
    try {
      const pending = await getOfflineOperations(ownerId);
      for (const operation of pending) {
        try {
          await api.post('/enterprise/offline-sync', operation);
          await removeOfflineOperation(ownerId, operation.operationId);
        } catch (cause) {
          hadErrors = true;
          await markOfflineOperationError(ownerId, operation, errMsg(cause));
        }
      }
      await refreshQueue();
      await refreshOrders();
      if (hadErrors) setError('Some queued updates need attention. See the queue details before retrying.');
      else if (pending.length) { setError(''); setOk(`${pending.length} offline update(s) synchronized.`); }
    } catch (cause) {
      setError(errMsg(cause));
    } finally {
      setBusy(false);
    }
  }, [busy, ownerId, refreshOrders, refreshQueue]);

  useEffect(() => {
    let active = true;
    getOfflineOperations(ownerId).then((items) => { if (active) setQueue(items); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    api.get('/operations/work-orders').then(async (response) => {
      if (!active) return;
      setOrders(response.data);
      await cacheWorkOrders(ownerId, response.data);
    }).catch(async (cause) => {
      const cached = await getCachedWorkOrders(ownerId);
      if (!active) return;
      if (cached.length) {
        setOrders(cached);
        setError(`Showing saved work orders while offline. ${errMsg(cause)}`);
      } else setError(errMsg(cause));
    });
    return () => { active = false; };
  }, [ownerId]);

  useEffect(() => {
    const onOnline = () => synchronize();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [synchronize]);

  const getLocation = () => new Promise((resolve, reject) => {
    if (!includeLocation) return resolve(undefined);
    if (!navigator.geolocation) return reject(new Error('This device does not provide location access.'));
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({
        lat: position.coords.latitude, lng: position.coords.longitude,
        accuracyM: position.coords.accuracy,
      }),
      (cause) => reject(new Error(`Location was not captured: ${cause.message}`)),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  });

  const enqueue = async (order, action) => {
    setError(''); setOk('');
    try {
      const operationId = crypto.randomUUID();
      const operation = {
        operationId, workOrderId: order._id, action, note: note.trim() || undefined,
        clientCreatedAt: new Date().toISOString(), location: await getLocation(),
      };
      if (action === 'submit_completion' && !operation.note) {
        throw new Error('Add a completion note before requesting review.');
      }
      await queueOfflineOperation(ownerId, operation);
      setNote('');
      await refreshQueue();
      setOk(navigator.onLine ? 'Update queued locally; synchronization started.' : 'Saved on this device. It will sync when online.');
      if (navigator.onLine) await synchronize();
    } catch (cause) { setError(errMsg(cause)); }
  };

  const canSync = can('field.offline.sync') && can('workOrders.update');
  const cancelQueued = async (operationId) => {
    try { await removeOfflineOperation(ownerId, operationId); await refreshQueue(); }
    catch (cause) { setError(errMsg(cause)); }
  };
  return <div className="enterprise-page">
    <PageTitle title="Offline field workspace" note="Work orders are cached on this device; queued updates are sent to the server when connected." />
    <Feedback error={error} ok={ok} />
    {!canSync && <div className="empty">Your role does not have permission to synchronize field updates.</div>}
    {canSync && <>
      <section className="card field-offline-controls">
        <div><strong>Connection:</strong> {navigator.onLine ? 'Online' : 'Offline'} · <strong>Queued:</strong> {queue.length}</div>
        <label className="consent"><input type="checkbox" checked={includeLocation} onChange={(event) => setIncludeLocation(event.target.checked)} />
          Capture GPS with my permission when I queue an update</label>
        <label className="field"><span>Field note</span><textarea rows="2" maxLength="2000" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional for start; required for completion review" /></label>
        <button className="btn accent" disabled={busy || !navigator.onLine} onClick={synchronize}>Sync queued updates</button>
      </section>
      <section className="card">
        <h2>Assigned work orders</h2>
        {!orders.length ? <div className="empty">No assigned work orders are available. Accept an assignment while online to enable offline start.</div>
          : <div className="enterprise-records">{orders.map((order) => <article key={order._id} className="enterprise-record">
            <div><strong>{order.orderNumber} · {order.title}</strong><small>{order.assetId?.assetCode || 'Asset'} · {order.customerId?.name || 'Customer'}</small></div>
            <Status value={order.status} />
            {order.status === 'scheduled' && order.assignmentAcceptedAt
              ? <button className="btn" onClick={() => enqueue(order, 'start')}>Queue start</button>
              : order.status === 'in_progress'
                ? <button className="btn" onClick={() => enqueue(order, 'submit_completion')}>Queue completion</button>
                : <small>{order.status === 'scheduled' ? 'Accept this assignment online before starting offline.' : 'No offline action available.'}</small>}
          </article>)}</div>}
      </section>
      <section className="card">
        <h2>Pending synchronization</h2>
        {!queue.length ? <div className="empty">No pending offline updates.</div>
          : <div className="enterprise-records">{queue.map((item) => <article className="enterprise-record" key={item.operationId}>
            <div><strong>{item.action.replace(/_/g, ' ')} · {item.workOrderId}</strong><small>Queued {when(item.clientCreatedAt)}{item.note ? ` · ${item.note}` : ''}</small>
              {item.syncError && <small className="sync-error">{item.syncError}</small>}</div>
            <button className="btn ghost" onClick={() => cancelQueued(item.operationId)}>Discard unsent</button>
          </article>)}</div>}
      </section>
    </>}
  </div>;
}

export function SafetyPage() {
  const { can } = useAuth();
  const canView = can('hse.incidents.view');
  const canReport = can('hse.incidents.report');
  const canManage = can('hse.incidents.manage');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ recordType: 'hazard', severity: 'moderate' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const load = useCallback(async () => {
    if (!canView) return;
    const response = await api.get('/enterprise/safety');
    setItems(response.data);
  }, [canView]);
  useEffect(() => {
    let active = true;
    if (canView) api.get('/enterprise/safety').then((response) => {
      if (active) setItems(response.data);
    }).catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [canView]);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setOk('');
    try {
      await api.post('/enterprise/safety', form);
      setForm({ recordType: 'hazard', severity: 'moderate' });
      setOk('Safety record submitted for review.');
      await load();
    } catch (cause) { setError(errMsg(cause)); }
  };
  const review = async (item, status) => {
    const correctiveAction = status === 'closed' ? window.prompt('Enter the corrective action or closure rationale:') : undefined;
    if (status === 'closed' && !correctiveAction?.trim()) return;
    try {
      await api.post(`/enterprise/safety/${item._id}/review`, { status, correctiveAction });
      setOk('Safety record updated.');
      await load();
    } catch (cause) { setError(errMsg(cause)); }
  };
  return <div className="enterprise-page">
    <PageTitle title="HSE and safety" note="Report hazards, incidents, and near misses. Records are tenant-scoped and audited." />
    <Feedback error={error} ok={ok} />
    {canReport && <form className="card enterprise-form" onSubmit={submit}>
      <h2>Report a safety record</h2>
      <div className="grid2">
        <label className="field">Type<select value={form.recordType} onChange={(event) => setForm({ ...form, recordType: event.target.value })}>
          {['hazard', 'incident', 'near_miss'].map((value) => <option key={value} value={value}>{value.replace(/_/g, ' ')}</option>)}</select></label>
        <label className="field">Severity<select value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
          {['low', 'moderate', 'high', 'critical'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="field">Title<input required minLength="4" maxLength="160" value={form.title || ''} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label className="field">Occurred at<input type="datetime-local" value={form.occurredAt || ''} onChange={(event) => setForm({ ...form, occurredAt: event.target.value })} /></label>
        <label className="field">Description<textarea required minLength="10" maxLength="5000" rows="3" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
      </div>
      <button className="btn accent">Submit report</button>
    </form>}
    {canView && <section className="card">
      <h2>Safety records</h2>
      {!items.length ? <div className="empty">No safety records available.</div> : <div className="enterprise-records">{items.map((item) => <article className="enterprise-record" key={item._id}>
        <div><strong>{item.incidentNumber} · {item.title}</strong><small>{item.recordType.replace(/_/g, ' ')} · {when(item.occurredAt)} · reported by {item.reportedBy?.name || '—'}</small><p>{item.description}</p>
          {item.correctiveAction && <small>Follow-up: {item.correctiveAction}</small>}</div>
        <Status value={item.severity} /><Status value={item.status} />
        {canManage && item.status === 'open' && <button className="btn" onClick={() => review(item, 'in_review')}>Start review</button>}
        {canManage && item.status === 'in_review' && <button className="btn accent" onClick={() => review(item, 'closed')}>Close record</button>}
      </article>)}</div>}
    </section>}
  </div>;
}

export function MaintenancePage() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    api.get('/enterprise/maintenance-priorities').then((response) => { if (active) setReport(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, []);
  return <div className="enterprise-page">
    <PageTitle title="Maintenance planning indicators" note="Transparent rules highlight records for human review; this is not failure prediction or a safety assessment." />
    <Feedback error={error} />
    <div className="notice">{report?.disclaimer || 'Scores are planning aids only and must not be used as evidence of asset safety.'}</div>
    <section className="card"><h2>Asset indicators</h2>
      {!report ? <div className="loading">Loading indicators…</div> : !report.items.length ? <div className="empty">No assets found.</div>
        : <div className="enterprise-records">{report.items.map((item) => <article className="enterprise-record" key={item.assetId}>
          <div><strong>{item.assetCode} · {item.category.replace(/_/g, ' ')}</strong><small>Last inspection {when(item.lastInspectionAt)} · Score {item.score}/100</small>
            <small>{item.factors.join(' · ')}</small></div><Status value={item.priority} />
        </article>)}</div>}
    </section>
  </div>;
}

export function InventoryTracePage() {
  const { can } = useAuth();
  const canViewBatches = can('batches.view');
  const canTrace = can('inventory.trace.view');
  const [batches, setBatches] = useState([]);
  const [trace, setTrace] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    if (canViewBatches) api.get('/batches').then((response) => { if (active) setBatches(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [canViewBatches]);
  const load = async (id) => {
    setTrace(null); setError('');
    try { const response = await api.get(`/enterprise/inventory/batches/${id}/trace`); setTrace(response.data); }
    catch (cause) { setError(errMsg(cause)); }
  };
  return <div className="enterprise-page">
    <PageTitle title="Material batch traceability" note="Review the batch record, movement ledger, and repair passports that reference each material lot." />
    <Feedback error={error} />
    {!canTrace && <div className="empty">Your role cannot view material trace records.</div>}
    {canTrace && <section className="card">
      <label className="field">Select batch<select defaultValue="" onChange={(event) => event.target.value && load(event.target.value)}>
        <option value="">Choose a material batch…</option>{batches.map((batch) => <option value={batch._id} key={batch._id}>{batch.batchNumber} · {batch.product}</option>)}
      </select></label>
      {trace && <>
        <div className="trace-summary"><strong>{trace.batch.batchNumber}</strong><span>{trace.batch.product}</span><Status value={trace.batch.qcStatus} />
          <span>{trace.batch.quantity} {trace.batch.unit || ''} · {trace.batch.warehouse}</span></div>
        <div className={`notice ${trace.ledger.reconciled === false ? 'notice-error' : ''}`}>
          {trace.ledger.reconciled === null
            ? 'A ledger opening balance is not available for this legacy batch; reconciliation cannot be confirmed.'
            : `Ledger ${trace.ledger.reconciled ? 'reconciles' : 'does not reconcile'}: opening ${trace.ledger.openingQuantity}, calculated ${trace.ledger.computedOnHand}, current ${trace.ledger.currentQuantity}.`}
        </div>
        <h2>Movement history</h2>
        {!trace.movements.length ? <div className="empty">No movements recorded.</div> : <div className="enterprise-records">{trace.movements.map((movement) => <article className="enterprise-record" key={movement._id}>
          <div><strong>{movement.movementNumber} · {movement.type.replace(/_/g, ' ')}</strong><small>{movement.quantity} {trace.batch.unit || ''} · {movement.warehouse} · {when(movement.createdAt)}</small>
            <small>{movement.reason}{movement.workOrderId ? ` · ${movement.workOrderId.orderNumber}` : ''}</small></div>
        </article>)}</div>}
        <h2>Repair passport references</h2>
        {!trace.repairs.length ? <div className="empty">No repair passports reference this batch.</div> : <div className="enterprise-records">{trace.repairs.map((repair) => <article className="enterprise-record" key={repair._id}>
          <div><strong>{repair.passportId}</strong><small>{repair.customerId?.name || 'Customer'} · {repair.assetId?.assetCode || 'Asset'}</small></div><Status value={repair.status} />
        </article>)}</div>}
      </>}
    </section>}
  </div>;
}

export function ProjectCostsPage() {
  const { can } = useAuth();
  const canViewProjects = can('projects.view');
  const canViewCosts = can('projects.costs.view');
  const canManageCosts = can('projects.costs.manage');
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ category: 'labor', incurredAt: new Date().toISOString().slice(0, 10) });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const loadCosts = useCallback(async (id) => {
    if (!id || !canViewCosts) return;
    const response = await api.get(`/enterprise/projects/${id}/costs`);
    setData(response.data);
  }, [canViewCosts]);
  useEffect(() => {
    let active = true;
    if (canViewProjects) api.get('/operations/projects').then((response) => {
      if (active) { setProjects(response.data); if (response.data[0]) setSelectedId(response.data[0]._id); }
    }).catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [canViewProjects]);
  useEffect(() => {
    let active = true;
    if (selectedId && canViewCosts) api.get(`/enterprise/projects/${selectedId}/costs`)
      .then((response) => { if (active) setData(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [canViewCosts, selectedId]);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setOk('');
    try {
      await api.post(`/enterprise/projects/${selectedId}/costs`, {
        ...form, amountCents: Math.round(Number(form.amount) * 100),
        incurredAt: new Date(form.incurredAt).toISOString(),
      });
      setForm({ category: 'labor', incurredAt: new Date().toISOString().slice(0, 10) });
      setOk('Project cost recorded.');
      await loadCosts(selectedId);
    } catch (cause) { setError(errMsg(cause)); }
  };
  return <div className="enterprise-page">
    <PageTitle title="Project cost control" note="Actual costs are recorded as append-only ledger entries and compared with each project’s configured budget." />
    <Feedback error={error} ok={ok} />
    <section className="card">
      <label className="field">Project<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
        {projects.map((project) => <option key={project._id} value={project._id}>{project.projectCode} · {project.title}</option>)}
      </select></label>
      {data && <div className="cost-summary"><div><small>Budget</small><strong>{money(data.project.budgetCents)}</strong></div>
        <div><small>Recorded actual</small><strong>{money(data.actualCents)}</strong></div>
        <div><small>Budget remaining</small><strong>{money(data.remainingCents)}</strong></div></div>}
    </section>
    {selectedId && canManageCosts && <form className="card enterprise-form" onSubmit={submit}>
      <h2>Record cost</h2><div className="grid2">
        <label className="field">Reference<input required minLength="2" maxLength="100" value={form.reference || ''} onChange={(event) => setForm({ ...form, reference: event.target.value })} /></label>
        <label className="field">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{['labor', 'material', 'travel', 'equipment', 'other'].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field">Amount (USD demo units)<input required type="number" min="0.01" step="0.01" value={form.amount || ''} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
        <label className="field">Date<input required type="date" value={form.incurredAt} onChange={(event) => setForm({ ...form, incurredAt: event.target.value })} /></label>
        <label className="field">Description<textarea required minLength="3" maxLength="1000" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
      </div><button className="btn accent">Save cost entry</button>
    </form>}
    {data && <section className="card"><h2>Cost ledger</h2>
      {!data.entries.length ? <div className="empty">No actual cost entries recorded.</div>
        : <div className="enterprise-records">{data.entries.map((entry) => <article className="enterprise-record" key={entry._id}>
          <div><strong>{entry.reference} · {entry.category}</strong><small>{entry.description} · {when(entry.incurredAt)} · {entry.recordedBy?.name || '—'}</small></div>
          <strong>{money(entry.amountCents)}</strong>
        </article>)}</div>}
    </section>}
  </div>;
}

export function OperationalReportPage() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const generate = async () => {
    setError('');
    try { const response = await api.get('/enterprise/reports/operational'); setReport(response.data); }
    catch (cause) { setError(errMsg(cause)); }
  };
  return <div className="enterprise-page">
    <PageTitle title="Operational reports" note="Reports are computed from tenant-scoped records currently stored in the platform." />
    <Feedback error={error} />
    <section className="card">
      <div className="row"><button className="btn accent" onClick={generate}>Generate local snapshot</button>
        {report && <small>Generated {when(report.generatedAt)}</small>}</div>
      <div className="notice">Local template report; no AI model or external service is used. It is not an engineering or HSE assessment.</div>
      {report && <div className="report-metrics">{Object.entries(report.metrics).map(([key, value]) => <div key={key}>
        <small>{key.replace(/([A-Z])/g, ' $1')}</small><strong>{key === 'recordedProjectCostCents' ? money(value) : value}</strong>
      </div>)}</div>}
    </section>
    {report && <section className="card">
      <h2>Action alerts</h2>
      {Object.entries(report.alerts || {}).every(([, items]) => !items.length)
        ? <div className="empty">No overdue, unassigned, expired-stock, or over-budget records were found in this report scope.</div>
        : <div className="enterprise-records">{Object.entries(report.alerts || {}).flatMap(([key, items]) => items.map((item, index) => {
          const identity = item.projectCode || item.orderNumber || item.batchNumber || item.title;
          const description = key === 'overBudgetProjects'
            ? `Recorded cost ${money(item.actualCents)} exceeds budget ${money(item.budgetCents)}`
            : key === 'expiredBatches'
              ? `${item.product} · expired ${when(item.expiryDate)} · ${item.quantity} ${item.unit || ''} remaining`
              : key === 'overdueTasks'
                ? `${item.projectId?.projectCode || 'Project'} · due ${when(item.dueAt)} · ${item.assignedTo?.name || 'Unassigned'}`
                : key === 'overdueWorkOrders'
                  ? `Due ${when(item.scheduledEnd)} · ${item.assignedTo?.name || 'Unassigned'}`
                  : key === 'overdueProjects'
                    ? `${item.status.replace(/_/g, ' ')} · target end ${when(item.endDate)}`
                    : `${item.priority} priority · created ${when(item.createdAt)}`;
          return <article className="enterprise-record" key={`${key}-${item._id || item.projectId}-${index}`}>
            <div><strong>{key.replace(/([A-Z])/g, ' $1')}: {identity}</strong><small>{item.title || item.projectId?.title || item.product}</small><small>{description}</small></div>
          </article>;
        }))}</div>}
      <small>Alerts are record-based indicators, not forecasts. Counts are exact; lists show up to 20 records per category.</small>
    </section>}
  </div>;
}

export function AssetScanPage() {
  const { can } = useAuth();
  const canView = can('assets.qr.view');
  const [asset, setAsset] = useState(null);
  const [error, setError] = useState('');
  const tokenValue = window.location.pathname.split('/').filter(Boolean).at(-1);
  useEffect(() => {
    let active = true;
    if (!canView) return () => { active = false; };
    api.get(`/enterprise/assets/scan/${encodeURIComponent(tokenValue)}`)
      .then((response) => { if (active) setAsset(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    return () => { active = false; };
  }, [canView, tokenValue]);
  return <div className="enterprise-page">
    <PageTitle title="Asset QR lookup" note="Only a signed-in user with asset QR permission can view this company-scoped record." />
    <Feedback error={error || (!canView ? 'Your role cannot access asset QR records.' : '')} />
    {asset && <section className="card asset-qr-result"><h2>{asset.assetCode}</h2><Status value={asset.status} />
      <p>{asset.category.replace(/_/g, ' ')} · {asset.material || 'Material not recorded'}</p>
      <p>{asset.location?.description || 'Location not recorded'}</p>
      {asset.location && <small>{asset.location.lat}, {asset.location.lng}</small>}
      <p>Criticality: {asset.maintenanceCriticality || 'medium'}</p>
      <small>Maintenance prioritization data does not certify the asset as safe.</small>
    </section>}
  </div>;
}
