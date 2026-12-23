import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Wrench, Users, Network, Boxes, FileText, Award, LogOut, Menu, Building2, ShieldCheck, ClipboardList, Briefcase, Bell, Headphones, MapPinned, Smartphone, ShieldAlert, Activity, PackageSearch, CircleDollarSign, FileBarChart } from 'lucide-react';
import { useAuth } from '../authContext';
import './Layout.css';
const NAV = [['/', 'Dashboard', LayoutDashboard, 'dashboard.view'], ['/repairs', 'Repair passports', Wrench, 'repairs.view'], ['/customers', 'Customers', Users, 'customers.view'],
  ['/assets', 'Assets', Network, 'assets.view'], ['/batches', 'Material batches', Boxes, 'batches.view'], ['/documents', 'Documents', FileText, 'documents.view'], ['/certificates', 'Certificates', Award, 'certificates.view'],
  ['/requests', 'Customer requests', ClipboardList, 'customerRequests.view'], ['/projects', 'Projects', Briefcase, 'projects.view'],
  ['/work-orders', 'Work orders', ClipboardList, 'workOrders.view'], ['/inventory', 'Inventory movements', Boxes, 'inventory.movements.view'],
  ['/quality', 'Quality inspections', ShieldCheck, 'quality.inspections.view'], ['/support', 'Support and warranty', Headphones, 'support.tickets.view'],
  ['/notifications', 'Notifications', Bell, 'notifications.view'],
  ['/map', 'Project and asset map', MapPinned, 'gis.map.view'],
  ['/field-offline', 'Offline field workspace', Smartphone, 'field.offline.sync'],
  ['/safety', 'HSE and safety', ShieldAlert, 'hse.incidents.view'],
  ['/maintenance', 'Maintenance planning', Activity, 'maintenance.risk.view'],
  ['/inventory-trace', 'Batch traceability', PackageSearch, 'inventory.trace.view'],
  ['/project-costs', 'Project cost control', CircleDollarSign, 'projects.costs.view'],
  ['/reports', 'Operational reports', FileBarChart, 'reports.generate']];
export default function Layout() {
  const { user, logout, can } = useAuth(); const [open, setOpen] = useState(false);
  return (
    <div className="shell">
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand">3X Engineering{user.isDemo && <strong className="demo-badge">DEMO MODE</strong>}<small>Repair Traceability</small></div>
        <nav>{[
          ...NAV.filter((item) => item[0] === '/'
            ? can(item[3]) || can('platform.dashboard.view')
            : item[0] === '/support' ? can('support.tickets.view') || can('warranty.claims.view')
              : item[0] === '/safety' ? can('hse.incidents.view') || can('hse.incidents.report')
                : can(item[3])),
          ...(can('users.view') || can('roles.view') ? [['/admin', 'Company Admin', Building2, 'users.view']] : []),
          ...(can('platform.companies.view') ? [['/platform', 'Super Admin', ShieldCheck, 'platform.companies.view']] : []),
        ].map((item) => {
          const [to, label, Icon] = item;
          return <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}><Icon size={18} />{label}</NavLink>;
        })}</nav>
        <div className="who">{user.name}<small>{user.role}</small><button className="btn ghost" onClick={async () => {
          try { await logout(); }
          catch { window.alert('You were signed out on this device, but the server could not confirm session revocation. Reconnect and sign in again.'); }
        }}><LogOut size={16} /> Sign out</button></div>
      </aside>
      <main><button className="menu btn ghost" aria-label="Toggle menu" onClick={() => setOpen(!open)}><Menu size={18} /></button>
        {user.isDemo && <div className="demo-banner" role="note">DEMO DATA — NOT REAL COMPANY RECORDS</div>}
        <Outlet />
      </main>
    </div>
  );
}
