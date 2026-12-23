import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Feedback } from '../components/Status';
export default function Scan() {
  const { token } = useParams(); const nav = useNavigate(); const [err, setErr] = useState('');
  useEffect(() => { api.get(`/repairs/scan/${token}`).then((r) => nav(`/repairs/${r.data.id}`, { replace: true })).catch((e) => setErr(errMsg(e))); }, [token, nav]);
  return err ? <Feedback error={err} /> : <div className="loading">Opening repair record…</div>;
}
