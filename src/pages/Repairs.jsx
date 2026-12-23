import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import DataTable from '../components/DataTable';
import { Feedback, Status } from '../components/Status';
import './Repairs.css';
export default function Repairs() {
  const { can } = useAuth(); const canWrite = can('repairs.create');
  const [rows, setRows] = useState(null); const [err, setErr] = useState('');
  const [lists, setLists] = useState({ customers: [], assets: [], batches: [] }); const [f, setF] = useState({ repairType: '', customerId: '', assetId: '', batchId: '', quantity: 1, certId: '' }); const [show, setShow] = useState(false);
  const load = () => api.get('/repairs').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);
  useEffect(() => { if (show && canWrite) Promise.all(['customers', 'assets', 'batches'].map((k) => api.get(`/${k}`))).then(([c, a, b]) => setLists({ customers: c.data, assets: a.data, batches: b.data.filter((x) => x.qcStatus === 'released') })).catch((e) => setErr(errMsg(e))); }, [show, canWrite]);
  const create = async (e) => {
    e.preventDefault(); setErr('');
    const body = { repairType: f.repairType, customerId: f.customerId, assetId: f.assetId };
    if (f.batchId) body.materials = [{ batchId: f.batchId, quantity: Number(f.quantity) }]; if (f.certId) body.applicators = [{ certId: f.certId }];
    try { await api.post('/repairs', body); setShow(false); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (<><div className="row head"><h1>Repair passports</h1>{canWrite && <button className="btn accent" onClick={() => setShow(!show)}>{show ? 'Cancel' : 'New repair'}</button>}</div><Feedback error={err} />
    {show && <form className="card" onSubmit={create}><h2>New repair passport</h2><div className="grid2">
      <div className="field"><label htmlFor="rt">Repair type</label><input id="rt" required value={f.repairType} onChange={set('repairType')} /></div>
      <div className="field"><label htmlFor="rc">Customer</label><select id="rc" required value={f.customerId} onChange={set('customerId')}><option value="">Select…</option>{lists.customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
      <div className="field"><label htmlFor="ra">Asset</label><select id="ra" required value={f.assetId} onChange={set('assetId')}><option value="">Select…</option>{lists.assets.map((c) => <option key={c._id} value={c._id}>{c.assetCode}</option>)}</select></div>
      <div className="field"><label htmlFor="rb">Released material batch</label><select id="rb" value={f.batchId} onChange={set('batchId')}><option value="">None yet</option>{lists.batches.map((c) => <option key={c._id} value={c._id}>{c.batchNumber}</option>)}</select></div>
      <div className="field"><label htmlFor="rq">Quantity</label><input id="rq" type="number" min="1" value={f.quantity} onChange={set('quantity')} /></div>
      <div className="field"><label htmlFor="rk">Applicator certificate ID</label><input id="rk" placeholder="3X-CERT-2026-0001" value={f.certId} onChange={set('certId')} /></div></div>
      <button className="btn accent">Create passport</button></form>}
    <div className="card">{rows === null ? <div className="loading">Loading…</div> : <DataTable rows={rows} empty="No repair passports yet. Create the first one above." columns={[
      { label: 'Passport', render: (r) => <Link to={`/repairs/${r._id}`}>{r.passportId}</Link> }, { label: 'Customer', render: (r) => r.customerId?.name }, { label: 'Asset', render: (r) => r.assetId?.assetCode },
      { label: 'Type', key: 'repairType' }, { label: 'Status', render: (r) => <Status value={r.status} /> }]} />}</div></>);
}
