import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import DataTable from '../components/DataTable';
import { Feedback, Status } from '../components/Status';
export default function Certificates() {
  const { can } = useAuth(); const [rows, setRows] = useState(null); const [err, setErr] = useState(''); const [f, setF] = useState({ holderName: '', employer: '', course: '', expiresAt: '' });
  const load = () => api.get('/certificates').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);
  const issue = async (e) => { e.preventDefault(); setErr(''); try { await api.post('/certificates', f); setF({ holderName: '', employer: '', course: '', expiresAt: '' }); load(); } catch (x) { setErr(errMsg(x)); } };
  const revoke = async (id) => { const reason = window.prompt('Reason for revoking this certificate?'); if (!reason) return; try { await api.post(`/certificates/${id}/revoke`, { reason }); load(); } catch (x) { setErr(errMsg(x)); } };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const state = (c) => (c.status === 'revoked' ? 'revoked' : new Date(c.expiresAt) < new Date() ? 'expired' : 'valid');
  return (<><h1>Applicator certificates</h1><Feedback error={err} />
    {can('certificates.issue') && <form className="card" onSubmit={issue}><h2>Issue certificate</h2><div className="grid2">
      <div className="field"><label htmlFor="h">Holder name</label><input id="h" required value={f.holderName} onChange={set('holderName')} /></div><div className="field"><label htmlFor="em">Employer</label><input id="em" value={f.employer} onChange={set('employer')} /></div>
      <div className="field"><label htmlFor="co">Course</label><input id="co" required value={f.course} onChange={set('course')} /></div><div className="field"><label htmlFor="ex">Expiry date</label><input id="ex" type="date" required value={f.expiresAt} onChange={set('expiresAt')} /></div></div><button className="btn accent">Issue certificate</button></form>}
    <div className="card">{rows === null ? <div className="loading">Loading…</div> : <DataTable rows={rows} empty="No certificates issued yet." columns={[
      { label: 'Certificate ID', render: (c) => <a href={`/verify/${c.certId}`} target="_blank" rel="noreferrer">{c.certId}</a> }, { label: 'Holder', key: 'holderName' }, { label: 'Course', key: 'course' },
      { label: 'Expires', render: (c) => new Date(c.expiresAt).toLocaleDateString() }, { label: 'Status', render: (c) => <Status value={state(c)} /> },
      ...(can('certificates.revoke') ? [{ label: '', render: (c) => c.status === 'active' ? <button className="btn ghost" onClick={() => revoke(c._id)}>Revoke</button> : '' }] : [])]} />}</div></>);
}
