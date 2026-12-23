import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../authContext';
import { Feedback } from '../components/Status';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../demo';
import './Login.css';

const routePermissions = (pathname) => {
  if (pathname === '/') return ['dashboard.view', 'platform.dashboard.view'];
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return ['users.view', 'roles.view'];
  if (pathname === '/platform' || pathname.startsWith('/platform/')) return ['platform.companies.view'];
  if (pathname.startsWith('/repairs') || pathname.startsWith('/scan/')) return ['repairs.view'];
  if (pathname.startsWith('/asset-scan/')) return ['assets.qr.view'];
  if (pathname === '/customers') return ['customers.view'];
  if (pathname === '/assets') return ['assets.view'];
  if (pathname === '/batches') return ['batches.view'];
  if (pathname === '/documents') return ['documents.view'];
  if (pathname === '/certificates') return ['certificates.view'];
  if (pathname === '/requests') return ['customerRequests.view'];
  if (pathname === '/projects') return ['projects.view'];
  if (pathname === '/work-orders') return ['workOrders.view'];
  if (pathname === '/inventory') return ['inventory.movements.view'];
  if (pathname === '/quality') return ['quality.inspections.view'];
  if (pathname === '/support') return ['support.tickets.view', 'warranty.claims.view'];
  if (pathname === '/notifications') return ['notifications.view'];
  if (pathname === '/map') return ['gis.map.view'];
  if (pathname === '/field-offline') return ['field.offline.sync'];
  if (pathname === '/safety') return ['hse.incidents.view', 'hse.incidents.report'];
  if (pathname === '/maintenance') return ['maintenance.risk.view'];
  if (pathname === '/inventory-trace') return ['inventory.trace.view'];
  if (pathname === '/project-costs') return ['projects.costs.view'];
  if (pathname === '/reports') return ['reports.generate'];
  return null;
};

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: 'company-admin@demo.3x.example', password: DEMO_PASSWORD });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showRoles, setShowRoles] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const user = await login(f.email, f.password);
      const from = loc.state?.from;
      const required = from?.pathname ? routePermissions(from.pathname) : null;
      const allowed = required?.some((permission) => user.permissions.includes(permission));
      nav(allowed ? from : '/', { replace: true });
    } catch (cause) {
      setErr(cause.message || 'Demo sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const chooseRole = async (account) => {
    setF({ email: account.email, password: DEMO_PASSWORD });
    setBusy(true);
    setErr('');
    try {
      await login(account.email, DEMO_PASSWORD);
      nav('/', { replace: true });
    } catch (cause) {
      setErr(cause.message || 'Demo sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <form className="card demo-login-card" onSubmit={submit}>
        <div className="demo-login-heading">
          <div>
            <span className="demo-badge">DEMO MODE</span>
            <h1>3X Engineering</h1>
          </div>
        </div>
        <p className="sub">Frontend-only product preview - no server or database required</p>
        <Feedback error={err} />
        <div className="field">
          <label htmlFor="e">Demo account email</label>
          <input id="e" type="email" required autoComplete="username" value={f.email} onChange={(event) => setF({ ...f, email: event.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="p">Demo password</label>
          <input id="p" type="password" required autoComplete="current-password" value={f.password} onChange={(event) => setF({ ...f, password: event.target.value })} />
        </div>
        <div className="demo-password-note">
          <strong>Local-only password</strong>
          <code>{DEMO_PASSWORD}</code>
        </div>
        <button className="btn accent" disabled={busy}>{busy ? 'Opening demo...' : 'Open demo dashboard'}</button>
        <button
          type="button"
          className="btn ghost role-picker-button"
          onClick={() => setShowRoles((value) => !value)}
        >
          {showRoles ? 'Hide role previews' : 'Preview every demo role'}
        </button>
        {showRoles && (
          <div className="demo-role-grid">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                type="button"
                className="demo-role-card"
                key={account.key}
                disabled={busy}
                onClick={() => chooseRole(account)}
              >
                <strong>{account.name.replace(/^Demo /, '')}</strong>
                <small>{account.email}</small>
              </button>
            ))}
          </div>
        )}
        <p className="demo-safety-note">DEMO DATA - fictional records only. Logout removes the local preview session.</p>
      </form>
    </div>
  );
}
