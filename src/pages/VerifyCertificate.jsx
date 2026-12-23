import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Status } from '../components/Status';
import './Login.css';
// Public page: shows only minimal certificate data.
export default function VerifyCertificate() {
  const { certId } = useParams(); const [c, setC] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { axios.get(`/api/certificates/verify/${encodeURIComponent(certId)}`).then((r) => setC(r.data)).catch((e) => setErr(e.response?.data?.error || 'Verification is unavailable right now.')); }, [certId]);
  return (<div className="login"><div className="card"><h1>Certificate verification</h1>
    {err && <div className="msg error" role="alert">{err}</div>}{!c && !err && <div className="loading">Checking…</div>}
    {c && <>{c.demoOnly && <div className="msg error" role="note">DEMO ONLY — this fictional record is not a real-world professional qualification.</div>}<p><Status value={c.state} /></p><dl><dt>Certificate ID</dt><dd>{c.certId}</dd><dt>Holder</dt><dd>{c.holderName}</dd><dt>Course</dt><dd>{c.course}</dd><dt>Issued</dt><dd>{new Date(c.issuedAt).toLocaleDateString()}</dd><dt>Expires</dt><dd>{new Date(c.expiresAt).toLocaleDateString()}</dd></dl></>}</div></div>);
}
