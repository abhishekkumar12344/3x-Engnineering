import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback, Status } from '../components/Status';
import './Documents.css';
export default function Documents() {
  const { can } = useAuth(); const [docs, setDocs] = useState(null); const [sel, setSel] = useState(null); const [revs, setRevs] = useState([]); const [err, setErr] = useState(''); const [f, setF] = useState({ title: '', category: 'design' });
  const load = () => api.get('/documents').then((r) => setDocs(r.data)).catch((e) => setErr(errMsg(e)));
  const loadRevs = (id) => api.get(`/documents/${id}/revisions`).then((r) => setRevs(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);
  const choose = (d) => { setSel(d); loadRevs(d._id); };
  const create = async (e) => { e.preventDefault(); setErr(''); try { await api.post('/documents', f); setF({ ...f, title: '' }); load(); } catch (x) { setErr(errMsg(x)); } };
  const upload = async (e) => { const file = e.target.files[0]; if (!file) return; const fd = new FormData(); fd.append('file', file); setErr(''); try { await api.post(`/documents/${sel._id}/revisions`, fd); loadRevs(sel._id); } catch (x) { setErr(errMsg(x)); } e.target.value = ''; };
  const approve = async (rid) => { setErr(''); try { await api.post(`/documents/revisions/${rid}/approve`); loadRevs(sel._id); load(); } catch (x) { setErr(errMsg(x)); } };
  const download = async (rev) => { const { data } = await api.get(`/documents/revisions/${rev._id}/download`, { responseType: 'blob' }); const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = rev.originalName; a.click(); };
  return (<><h1>Documents</h1><Feedback error={err} />
    {can('documents.upload') && <form className="card row" onSubmit={create}><div className="field"><label htmlFor="dt">Title</label><input id="dt" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
      <div className="field"><label htmlFor="dc">Category</label><select id="dc" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{['design', 'datasheet', 'manual', 'inspection', 'certificate', 'general'].map((c) => <option key={c}>{c}</option>)}</select></div><button className="btn accent">Create document</button></form>}
    <div className="docs"><div className="card"><h2>All documents</h2>{docs === null ? <div className="loading">Loading…</div> : docs.length === 0 ? <div className="empty">No documents yet.</div> :
      <ul className="list">{docs.map((d) => <li key={d._id}><button className={`btn ghost ${sel?._id === d._id ? 'on' : ''}`} onClick={() => choose(d)}>{d.title}</button><small>{d.currentApprovedRevisionId ? `Approved rev ${d.currentApprovedRevisionId.revision}` : 'No approved revision'}</small></li>)}</ul>}</div>
      <div className="card"><h2>{sel ? `Revisions: ${sel.title}` : 'Select a document'}</h2>
        {sel && can('documents.revise') && <div className="field"><label htmlFor="up">Upload a new revision (PDF, PNG or JPEG, max 20 MB)</label><input id="up" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={upload} /></div>}
        {sel && (revs.length === 0 ? <div className="empty">No revisions uploaded.</div> : <ul className="list">{revs.map((r) => <li key={r._id}><b>Rev {r.revision}</b> <Status value={r.status} /> <small>{r.originalName} · {r.uploadedBy?.name}</small>
          <span className="row"><button className="btn ghost" onClick={() => download(r)}>Download</button>{r.status === 'draft' && can('documents.approve') && <button className="btn" onClick={() => approve(r._id)}>Approve</button>}</span></li>)}</ul>)}</div></div></>);
}
