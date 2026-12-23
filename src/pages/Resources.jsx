import { useEffect, useState, useCallback } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import DataTable from '../components/DataTable';
import { Feedback, Status } from '../components/Status';
import './Resources.css';
const CATS = ['gas_pipeline', 'petroleum_pipeline', 'industrial_pipeline', 'water_pipeline', 'pressure_vessel', 'storage_tank', 'flange_equipment'];
const d = (v) => (v ? new Date(v).toLocaleDateString() : '–');
const CONFIG = {
  customers: { title: 'Customers', perm: 'customers.create', fields: [['name', 'Name', 'text', true], ['country', 'Country', 'text']],
    cols: [{ label: 'Name', key: 'name' }, { label: 'Country', key: 'country' }, { label: 'Status', render: (r) => <Status value={r.status} /> }] },
  assets: { title: 'Pipeline and equipment assets', perm: 'assets.create', fields: [['assetCode', 'Asset code', 'text', true], ['category', 'Category', 'select', true, CATS], ['customerId', 'Customer', 'ref:customers', true], ['material', 'Pipe material', 'text'], ['installedAt', 'Installation date', 'date'], ['maintenanceCriticality', 'Maintenance criticality', 'select', false, ['low', 'medium', 'high', 'critical']], ['locationLat', 'Latitude', 'number'], ['locationLng', 'Longitude', 'number'], ['locationDescription', 'Site description', 'text']],
    cols: [{ label: 'Code', key: 'assetCode' }, { label: 'Category', render: (r) => r.category.replace(/_/g, ' ') }, { label: 'Customer', render: (r) => r.customerId?.name }, { label: 'Material', key: 'material' }] },
  batches: { title: 'Material batches', perm: 'batches.create', release: 'batches.issue', fields: [['batchNumber', 'Batch number', 'text', true], ['product', 'Product', 'text', true], ['mfgDate', 'Manufacture date', 'date'], ['expiryDate', 'Expiry date', 'date']],
    cols: [{ label: 'Batch', key: 'batchNumber' }, { label: 'Product', key: 'product' }, { label: 'Expiry', render: (r) => d(r.expiryDate) }, { label: 'Quality status', render: (r) => <Status value={r.qcStatus} /> }] },
};
export default function Resources({ kind }) {
  const cfg = CONFIG[kind]; const { can } = useAuth();
  const [rows, setRows] = useState(null); const [q, setQ] = useState(''); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [form, setForm] = useState({}); const [refs, setRefs] = useState([]);
  const [qr, setQr] = useState(null);
  const load = useCallback(() => api.get(`/${kind}`, { params: { q } }).then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e))), [kind, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => { if (kind === 'assets') api.get('/customers').then((r) => setRefs(r.data)).catch((e) => setErr(errMsg(e))); }, [kind]);
  const save = async (e) => {
    e.preventDefault(); setErr(''); setOk('');
    try {
      const payload = { ...form };
      if (kind === 'assets') {
        const hasLatitude = payload.locationLat !== undefined;
        const hasLongitude = payload.locationLng !== undefined;
        if (hasLatitude !== hasLongitude) throw new Error('Enter both latitude and longitude to add a location.');
        if (hasLatitude) payload.location = {
          lat: Number(payload.locationLat), lng: Number(payload.locationLng),
          ...(payload.locationDescription ? { description: payload.locationDescription } : {}),
        };
        ['locationLat', 'locationLng', 'locationDescription'].forEach((key) => delete payload[key]);
      }
      await api.post(`/${kind}`, payload); setForm({}); setOk('Saved.'); load();
    } catch (x) { setErr(errMsg(x)); }
  };
  const showQr = async (asset) => {
    setErr(''); setQr(null);
    try { const response = await api.get(`/enterprise/assets/${asset._id}/qr`); setQr(response.data); }
    catch (x) { setErr(errMsg(x)); }
  };
  const release = async (id, decision) => { try { await api.post(`/batches/${id}/release`, { decision }); load(); } catch (x) { setErr(errMsg(x)); } };
  let cols = cfg.cols;
  if (kind === 'batches' && can(cfg.release)) cols = [...cols, { label: 'Quality decision', render: (r) => r.qcStatus === 'quarantine' ? <span className="row"><button className="btn" onClick={() => release(r._id, 'released')}>Release</button><button className="btn ghost" onClick={() => release(r._id, 'rejected')}>Reject</button></span> : '–' }];
  if (kind === 'assets' && can('assets.qr.view')) cols = [...cols, { label: 'Tracking', render: (asset) => <button className="btn ghost" onClick={() => showQr(asset)}>Show QR</button> }];
  return (<><h1>{cfg.title}</h1><Feedback error={err} ok={ok} />
    {qr && <div className="qr-overlay" role="dialog" aria-modal="true" aria-label="Asset QR code">
      <section className="card qr-panel"><button className="btn ghost" onClick={() => setQr(null)}>Close</button>
        <h2>{qr.assetCode}</h2><img src={qr.dataUrl} alt={`QR code for ${qr.assetCode}`} />
        <p>Scanning requires signing in with asset QR permission.</p></section>
    </div>}
    {can(cfg.perm) && <form className="card form" onSubmit={save}><h2>Add new</h2><div className="grid2">{cfg.fields.map(([k, label, type, req, opts]) => (
      <div className="field" key={k}><label htmlFor={k}>{label}</label>
        {type === 'select' ? <select id={k} required={req} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })}><option value="">Select…</option>{opts.map((o) => <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>)}</select>
        : type.startsWith('ref') ? <select id={k} required={req} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })}><option value="">Select…</option>{refs.map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}</select>
        : <input id={k} type={type} required={req} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}</div>))}</div>
      <button className="btn accent">Save {cfg.title.toLowerCase()}</button></form>}
    <div className="card"><div className="field"><label htmlFor="s">Search</label><input id="s" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type to filter" /></div>
      {rows === null ? <div className="loading">Loading…</div> : <DataTable columns={cols} rows={rows} />}</div></>);
}
