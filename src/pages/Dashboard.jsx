import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../authContext';
import { Feedback } from '../components/Status';
import './Dashboard.css';

const DASHBOARDS = {
  'super-admin': { title: 'Platform overview', tiles: [['companies', 'Companies'], ['activeCompanies', 'Active companies'], ['users', 'Users'], ['activeUsers', 'Active users']] },
  'company-admin': { title: 'Company overview', tiles: [['customers', 'Customers'], ['assets', 'Assets'], ['projects', 'Projects'], ['workOrders', 'Work orders'], ['pendingRequests', 'Requests to review'], ['pendingInspections', 'Quality reviews'], ['openTickets', 'Open support cases'], ['batchesReleased', 'Released batches'], ['documents', 'Documents'], ['certActive', 'Valid certificates']] },
  director: { title: 'Management overview', tiles: [['customers', 'Customers'], ['projects', 'Projects'], ['workOrders', 'Work orders'], ['repairs', 'Repair records'], ['pending', 'Pending approvals'], ['pendingRequests', 'Requests to review'], ['openTickets', 'Open support cases'], ['certActive', 'Valid certificates']] },
  'department-manager': { title: 'Department overview', tiles: [['projects', 'Department projects'], ['projectTasks', 'Open project tasks'], ['workOrders', 'Work orders'], ['pendingRequests', 'Requests to review'], ['pendingInspections', 'Quality reviews'], ['assets', 'Assets'], ['repairs', 'Repair records'], ['documents', 'Documents']] },
  engineering: { title: 'Engineering workspace', tiles: [['projects', 'Projects'], ['projectTasks', 'Open project tasks'], ['workOrders', 'Work orders'], ['customerRequests', 'Customer requests'], ['assets', 'Assets'], ['repairs', 'Repair records'], ['pending', 'Awaiting review'], ['approved', 'Approved records']] },
  'field-engineer': { title: 'Field operations', tiles: [['workOrders', 'Assigned work orders'], ['pendingWorkOrders', 'Active field tasks'], ['assets', 'Assets'], ['repairs', 'Assigned repair records'], ['pendingInspections', 'Quality reviews']] },
  quality: { title: 'Quality overview', tiles: [['pendingInspections', 'Inspections to review'], ['inspections', 'Total inspections'], ['batchesReleased', 'Released batches'], ['repairs', 'Repair records'], ['pending', 'Quality review queue'], ['documents', 'Documents']] },
  documents: { title: 'Document management', tiles: [['documents', 'Documents'], ['pending', 'Pending review']] },
  sales: { title: 'Sales overview', tiles: [['customers', 'Customers'], ['customerRequests', 'Customer requests'], ['projects', 'Projects'], ['assets', 'Customer assets'], ['repairs', 'Active repair records']] },
  warehouse: { title: 'Warehouse overview', tiles: [['batchesReleased', 'Released batches'], ['inventoryMovements', 'Stock movements'], ['repairs', 'Repair records']] },
  training: { title: 'Training overview', tiles: [['certActive', 'Valid certificates'], ['certExpiring', 'Expiring soon']] },
  support: { title: 'Customer support', tiles: [['customers', 'Customers'], ['openTickets', 'Open support cases'], ['warrantyClaims', 'Warranty claims to review'], ['pendingRequests', 'Requests to review'], ['repairs', 'Repair records']] },
  procurement: { title: 'Procurement overview', tiles: [['batchesReleased', 'Released batches'], ['assets', 'Tracked assets']] },
  distributor: { title: 'Distributor portal', tiles: [['customerRequests', 'Your service requests'], ['openTickets', 'Open support cases'], ['repairs', 'Authorized repair records'], ['certActive', 'Authorized certificates']] },
  customer: { title: 'Customer portal', tiles: [['customerRequests', 'Your service requests'], ['openTickets', 'Open support cases'], ['warrantyClaims', 'Claims awaiting review'], ['repairs', 'Your repair records'], ['pending', 'Awaiting review']] },
};

const labelFor = (status) => status.replace(/_/g, ' ');

export default function Dashboard() {
  const { user, can } = useAuth();
  const dashboardKey = user?.roles?.find((role) => role.dashboardKey)?.dashboardKey || user?.dashboardKey || 'company-admin';
  const isPlatform = dashboardKey === 'super-admin';
  const canSeeCompanyAudit = can('auditLogs.view');
  const canSeePlatformAudit = can('platform.audit.view');
  const canSeeOperationalAlerts = can('reports.generate');
  const config = DASHBOARDS[dashboardKey] || DASHBOARDS['company-admin'];
  const [data, setData] = useState(null);
  const [activity, setActivity] = useState([]);
  const [operationalReport, setOperationalReport] = useState(null);
  const [operationalReportError, setOperationalReportError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const request = isPlatform ? api.get('/platform/dashboard') : api.get('/stats/dashboard');
    request.then((response) => { if (active) setData(response.data); })
      .catch((cause) => { if (active) setError(errMsg(cause)); });
    if (isPlatform) {
      api.get('/platform/audit').then((response) => { if (active) setActivity(response.data.slice(0, 5)); })
        .catch((cause) => { if (active && canSeePlatformAudit) setError(errMsg(cause)); });
    } else if (canSeeCompanyAudit) {
      api.get('/stats/audit').then((response) => { if (active) setActivity(response.data.slice(0, 5)); })
        .catch((cause) => { if (active) setError(errMsg(cause)); });
    }
    if (!isPlatform && canSeeOperationalAlerts) {
      api.get('/enterprise/reports/operational')
        .then((response) => { if (active) setOperationalReport(response.data); })
        .catch((cause) => { if (active) setOperationalReportError(errMsg(cause)); });
    }
    return () => { active = false; };
  }, [isPlatform, canSeeCompanyAudit, canSeePlatformAudit, canSeeOperationalAlerts]);

  const repairCounts = useMemo(() => Object.fromEntries(
    (data?.repairsByStatus || []).map((item) => [item._id, item.count]),
  ), [data]);
  const repairs = Object.values(repairCounts).reduce((sum, count) => sum + count, 0);
  const tileValues = {
    ...(data || {}),
    repairs,
    pending: repairCounts.submitted || 0,
    approved: (repairCounts.approved || 0) + (repairCounts.closed || 0),
  };
  const quickActions = isPlatform
    ? [{ label: 'Manage companies', to: '/platform' }, { label: 'Platform users', to: '/platform' }]
    : [
      can('repairs.create') && { label: 'New repair passport', to: '/repairs' },
      can('customers.create') && { label: 'Add customer', to: '/customers' },
      can('users.create') && { label: 'Manage users', to: '/admin' },
      can('documents.upload') && { label: 'Manage documents', to: '/documents' },
      can('customerRequests.view') && { label: 'Customer requests', to: '/requests' },
      can('projects.view') && { label: 'Projects', to: '/projects' },
      can('workOrders.view') && { label: 'Work orders', to: '/work-orders' },
      can('inventory.movements.view') && { label: 'Inventory movements', to: '/inventory' },
      can('quality.inspections.view') && { label: 'Quality inspections', to: '/quality' },
      (can('support.tickets.view') || can('warranty.claims.view')) && { label: 'Support cases', to: '/support' },
    ].filter(Boolean);

  if (error) return <Feedback error={error} />;
  if (!data) return <div className="loading">Loading dashboard…</div>;
  return (
    <>
      <div className="row dashboard-heading">
        <div>
          <h1>{config.title}</h1>
          <p>Welcome, {user?.name}. {user?.role || 'Authorized user'} workspace.</p>
        </div>
        {user?.isDemo && <strong className="demo-badge">DEMO DATA — NOT REAL COMPANY RECORDS</strong>}
      </div>
      <div className="tiles">{config.tiles.map(([key, label]) => (
        <div className="card tile" key={key}><strong>{tileValues[key] || 0}</strong><span>{label}</span></div>
      ))}</div>
      {canSeeOperationalAlerts && <div className="card">
        <h2>Operational alerts</h2>
        <Feedback error={operationalReportError} />
        {operationalReport
          ? <div className="tiles">{[
            ['overdueProjects', 'Overdue projects'],
            ['overdueWorkOrders', 'Overdue work orders'],
            ['overdueTasks', 'Overdue tasks'],
            ['unassignedWorkOrders', 'Unassigned work orders'],
            ['expiredBatches', 'Expired stock batches'],
            ['overBudgetProjects', 'Projects over configured budget'],
          ].map(([key, label]) => <div className="card tile" key={key}>
            <strong>{operationalReport.metrics[key] || 0}</strong><span>{label}</span>
          </div>)}</div>
          : <div className="loading">Loading current operational alerts…</div>}
        <p>Counts are based on stored dates, statuses, stock quantity, and configured project budgets. See Operational reports for record details.</p>
      </div>}
      {quickActions.length > 0 && <div className="card"><h2>Quick actions</h2><div className="row">
        {quickActions.map((action) => <Link className="btn accent" key={action.to + action.label} to={action.to}>{action.label}</Link>)}
      </div></div>}
      {Object.keys(repairCounts).length > 0 && <div className="card"><h2>Repair passport status</h2>
        <div className="bars">{['draft', 'submitted', 'approved', 'closed'].map((status) => (
          <div className="bar" key={status}><span>{labelFor(status)}</span><div><i style={{ width: `${repairs ? ((repairCounts[status] || 0) / repairs) * 100 : 0}%` }} /></div><b>{repairCounts[status] || 0}</b></div>
        ))}</div>
      </div>}
      <div className="card"><h2>{isPlatform ? 'Recent platform activity' : 'Recent company activity'}</h2>
        {activity.length === 0 ? <div className="empty">No recent activity.</div> : <ul className="activity-list">
          {activity.map((item) => <li key={item._id}><strong>{item.action}</strong><span>{item.userId?.name || 'System'} · {new Date(item.createdAt).toLocaleString()}</span></li>)}
        </ul>}
      </div>
    </>
  );
}
