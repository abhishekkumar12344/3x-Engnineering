import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback, Status } from '../components/Status';
import './RepairDetail.css';
export default function RepairDetail() {
  const { id } = useParams(); const { can } = useAuth();
  const [r, setR] = useState(null); const [qr, setQr] = useState(null); const [err, setErr] = useState(''); const [ev, setEv] = useState({ type: 'note', text: '' });
  const load = useCallback(() => api.get(`/repairs/${id}`).then((x) => setR(x.data)).catch((e) => setErr(errMsg(e))), [id]);
  useEffect(() => { load(); api.get(`/repairs/${id}/qr`).then((x) => setQr(x.data.dataUrl)).catch(() => {}); }, [id, load]);
  const act = (path, body) => async () => { setErr(''); try { await api.post(`/repairs/${id}/${path}`, body); load(); } catch (x) { setErr(errMsg(x)); } };
  const addEvent = async (e) => { e.preventDefault(); setErr(''); try { await api.post(`/repairs/${id}/events`, ev); setEv({ ...ev, text: '' }); load(); } catch (x) { setErr(errMsg(x)); } };
  const exportJson = async () => { const { data } = await api.get(`/repairs/${id}/export`); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = `${r.passportId}.json`; a.click(); };
  if (!r) return err ? <Feedback error={err} /> : <div className="loading">Loading…</div>;
  return (<><div className="row head"><h1>{r.passportId}</h1><Status value={r.status} /></div><Feedback error={err} />
    <div className="detail"><div>
      <div className="card"><h2>Record</h2><dl><dt>Customer</dt><dd>{r.customerId?.name}</dd><dt>Asset</dt><dd>{r.assetId?.assetCode}</dd><dt>Repair type</dt><dd>{r.repairType}</dd><dt>Distributor</dt><dd>{r.distributorId?.name || '–'}</dd><dt>Created by</dt><dd>{r.createdBy?.name}</dd>
        <dt>Material batches</dt><dd>{r.materials.length ? r.materials.map((m) => `${m.batchNumber} × ${m.quantity}`).join(', ') : 'None recorded'}</dd><dt>Applicators</dt><dd>{r.applicators.length ? r.applicators.map((a) => `${a.name} (${a.certId})`).join(', ') : 'None recorded'}</dd></dl></div>
      <div className="card"><h2>Inspection and event history</h2>{r.events.length === 0 ? <div className="empty">No events yet.</div> : <ul className="timeline">{r.events.map((e) => <li key={e._id}><b>{e.type.replace(/_/g, ' ')}</b> – {e.text}<small>{e.by?.name} · {new Date(e.at).toLocaleString()}</small></li>)}</ul>}
        {can('repairs.update') && r.status !== 'closed' && <form onSubmit={addEvent}><div className="row"><select aria-label="Event type" value={ev.type} onChange={(e) => setEv({ ...ev, type: e.target.value })}>{['note', 'inspection', 'checklist', 'non_conformance', 'corrective_action'].map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}</select>
          <input aria-label="Event text" required minLength={2} style={{ flex: 1 }} value={ev.text} onChange={(e) => setEv({ ...ev, text: e.target.value })} placeholder="What was observed or done?" /><button className="btn">Add event</button></div></form>}</div>
      <div className="card"><h2>Approvals</h2>{r.approvals.length === 0 ? <div className="empty">No decisions recorded.</div> : <ul className="timeline">{r.approvals.map((a, i) => <li key={i}><b>{a.decision}</b> by {a.by?.name}{a.comment && ` – ${a.comment}`}<small>{new Date(a.at).toLocaleString()}</small></li>)}</ul>}</div></div>
    <div><div className="card qr"><h2>Passport QR</h2>{qr && <img src={qr} alt={`QR code for ${r.passportId}`} />}<p>Scanning requires sign-in and access to this record.</p></div>
      <div className="card"><h2>Actions</h2><div className="row">
        {can('repairs.submit') && r.status === 'draft' && <button className="btn" onClick={act('submit')}>Submit for approval</button>}
        {can('repairs.approve') && r.status === 'submitted' && <><button className="btn accent" onClick={act('decision', { decision: 'approved' })}>Approve</button><button className="btn ghost" onClick={act('decision', { decision: 'rejected', comment: 'Returned for changes' })}>Return to draft</button></>}
        {can('repairs.approve') && r.status === 'approved' && <button className="btn" onClick={act('close')}>Close repair</button>}
        <button className="btn ghost" onClick={exportJson}>Export record</button></div></div></div></div></>);
}
