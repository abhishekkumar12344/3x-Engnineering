export const DEMO_PASSWORD = '3X-Local-Demo#2026';

const allPermissions = [
  'dashboard.view', 'platform.dashboard.view', 'users.view', 'users.create', 'users.update', 'users.deactivate',
  'roles.view', 'roles.manage', 'departments.view', 'departments.manage', 'customers.view', 'customers.create',
  'customers.update', 'distributors.view', 'distributors.create', 'distributors.update', 'assets.view', 'assets.create',
  'assets.update', 'assets.qr.view', 'repairs.view', 'repairs.create', 'repairs.update', 'repairs.submit', 'repairs.review',
  'repairs.approve', 'batches.view', 'batches.create', 'batches.issue', 'documents.view', 'documents.upload',
  'documents.revise', 'documents.approve', 'certificates.view', 'certificates.issue', 'certificates.revoke',
  'projects.view', 'projects.create', 'projects.update', 'projects.tasks.manage', 'projects.costs.view',
  'projects.costs.manage', 'customerRequests.view', 'customerRequests.create', 'customerRequests.manage',
  'workOrders.view', 'workOrders.create', 'workOrders.update', 'workOrders.assign', 'field.tasks.view',
  'field.tasks.update', 'field.offline.sync', 'inventory.manage', 'inventory.movements.view',
  'inventory.movements.create', 'inventory.trace.view', 'quality.inspections.view', 'quality.inspections.create',
  'quality.inspections.update', 'quality.inspections.submit', 'quality.inspections.review', 'reports.view',
  'reports.export', 'reports.generate', 'auditLogs.view', 'company.settings.manage', 'platform.companies.view',
  'platform.companies.manage', 'platform.users.view', 'platform.roles.manage', 'platform.audit.view',
  'sales.pipeline.view', 'sales.pipeline.manage', 'training.manage', 'support.manage', 'support.tickets.view',
  'support.tickets.create', 'support.tickets.manage', 'warranty.claims.view', 'warranty.claims.create',
  'warranty.claims.manage', 'notifications.view', 'procurement.manage', 'gis.map.view', 'hse.incidents.view',
  'hse.incidents.report', 'hse.incidents.manage', 'maintenance.risk.view',
];

const role = (key, name, dashboardKey, permissions) => ({ key, name, dashboardKey, permissions });

export const DEMO_ROLES = [
  role('super_admin', 'Super Admin', 'super-admin', allPermissions.filter((p) => p.startsWith('platform.') || p === 'auditLogs.view')),
  role('company_admin', 'Company Admin', 'company-admin', allPermissions.filter((p) => !p.startsWith('platform.'))),
  role('director', 'Director', 'director', ['dashboard.view', 'customers.view', 'assets.view', 'repairs.view', 'projects.view', 'workOrders.view', 'batches.view', 'documents.view', 'certificates.view', 'customerRequests.view', 'reports.view', 'reports.generate', 'reports.export', 'auditLogs.view', 'quality.inspections.view', 'support.tickets.view', 'warranty.claims.view']),
  role('department_manager', 'Department Manager', 'department-manager', ['dashboard.view', 'employees.view', 'projects.view', 'projects.tasks.manage', 'workOrders.view', 'workOrders.update', 'customerRequests.view', 'assets.view', 'repairs.view', 'quality.inspections.view', 'documents.view', 'reports.view']),
  role('engineering_manager', 'Engineering Manager', 'engineering', ['dashboard.view', 'projects.view', 'projects.update', 'projects.tasks.manage', 'workOrders.view', 'assets.view', 'repairs.view', 'repairs.review', 'repairs.approve', 'documents.view', 'documents.approve', 'quality.inspections.view', 'reports.view']),
  role('engineer', 'Engineer', 'engineering', ['dashboard.view', 'projects.view', 'projects.tasks.manage', 'workOrders.view', 'workOrders.update', 'field.tasks.view', 'field.tasks.update', 'assets.view', 'repairs.view', 'repairs.create', 'repairs.update', 'repairs.submit', 'documents.view']),
  role('field_engineer', 'Field Engineer', 'field-engineer', ['dashboard.view', 'field.tasks.view', 'field.tasks.update', 'field.offline.sync', 'workOrders.view', 'workOrders.update', 'assets.view', 'assets.qr.view', 'repairs.view', 'repairs.update', 'gis.map.view', 'hse.incidents.report', 'notifications.view']),
  role('quality_manager', 'Quality Manager', 'quality', ['dashboard.view', 'quality.inspections.view', 'quality.inspections.update', 'quality.inspections.review', 'repairs.view', 'repairs.review', 'repairs.approve', 'batches.view', 'batches.issue', 'documents.view', 'documents.approve', 'reports.view']),
  role('quality_inspector', 'Quality Inspector', 'quality', ['dashboard.view', 'quality.inspections.view', 'quality.inspections.create', 'quality.inspections.submit', 'quality.inspections.update', 'batches.view', 'assets.view', 'repairs.view', 'repairs.review', 'notifications.view']),
  role('document_manager', 'Document Manager', 'documents', ['dashboard.view', 'documents.view', 'documents.upload', 'documents.revise', 'documents.approve', 'repairs.view', 'projects.view', 'auditLogs.view']),
  role('sales_manager', 'Sales Manager', 'sales', ['dashboard.view', 'customers.view', 'customers.create', 'customers.update', 'distributors.view', 'customerRequests.view', 'projects.view', 'sales.pipeline.view', 'sales.pipeline.manage', 'reports.view']),
  role('sales_executive', 'Sales Executive', 'sales', ['dashboard.view', 'customers.view', 'customers.create', 'customers.update', 'customerRequests.view', 'customerRequests.create', 'distributors.view', 'projects.view', 'sales.pipeline.view']),
  role('warehouse_manager', 'Warehouse Manager', 'warehouse', ['dashboard.view', 'batches.view', 'batches.create', 'batches.issue', 'inventory.manage', 'inventory.movements.view', 'inventory.movements.create', 'inventory.trace.view', 'procurement.manage', 'assets.view', 'reports.view']),
  role('inventory_staff', 'Inventory Staff', 'warehouse', ['dashboard.view', 'batches.view', 'inventory.manage', 'inventory.movements.view', 'inventory.movements.create', 'inventory.trace.view', 'assets.view']),
  role('training_manager', 'Training Manager', 'training', ['dashboard.view', 'certificates.view', 'certificates.issue', 'certificates.revoke', 'training.manage', 'reports.view']),
  role('trainer', 'Trainer', 'training', ['dashboard.view', 'certificates.view', 'certificates.issue', 'training.manage']),
  role('customer_support', 'Customer Support', 'support', ['dashboard.view', 'customers.view', 'customerRequests.view', 'support.tickets.view', 'support.tickets.create', 'support.tickets.manage', 'warranty.claims.view', 'warranty.claims.manage', 'notifications.view']),
  role('procurement_manager', 'Procurement Manager', 'procurement', ['dashboard.view', 'batches.view', 'batches.create', 'inventory.manage', 'inventory.movements.view', 'inventory.trace.view', 'procurement.manage', 'reports.view']),
  role('distributor', 'Distributor', 'distributor', ['dashboard.view', 'distributors.view', 'customers.view', 'assets.view', 'assets.qr.view', 'repairs.view', 'customerRequests.view', 'customerRequests.create', 'support.tickets.view', 'support.tickets.create', 'warranty.claims.view', 'warranty.claims.create', 'certificates.view', 'documents.view']),
  role('customer', 'Customer', 'customer', ['dashboard.view', 'customers.view', 'assets.view', 'assets.qr.view', 'repairs.view', 'customerRequests.view', 'customerRequests.create', 'support.tickets.view', 'support.tickets.create', 'warranty.claims.view', 'warranty.claims.create', 'certificates.view', 'documents.view', 'notifications.view']),
];

export const DEMO_ACCOUNTS = DEMO_ROLES.map((item) => ({
  ...item,
  email: `${item.key.replace(/_/g, '-')}@demo.3x.example`,
  name: `Demo ${item.name}`,
}));

export function findDemoAccount(email) {
  return DEMO_ACCOUNTS.find((item) => item.email === String(email || '').trim().toLowerCase());
}

export function createDemoUser(account) {
  const roleScope = account.key === 'super_admin'
    ? { scopeType: 'global', scopeId: 'global' }
    : { scopeType: 'company', scopeId: '8e64a91904524482263198df' };
  return {
    id: `demo-${account.key}`,
    name: account.name,
    email: account.email,
    companyId: '8e64a91904524482263198df',
    departmentId: '8b607c6a7536480109bd3726',
    status: 'active',
    isDemo: true,
    role: account.name,
    dashboardKey: account.dashboardKey,
    roles: [{ key: account.key, name: account.name, dashboardKey: account.dashboardKey, ...roleScope }],
    permissions: account.permissions,
  };
}

const demoCustomers = [
  { _id: 'demo-customer-1', name: 'Northstar Water Cooperative', country: 'Canada', category: 'Utility', status: 'active', isDemo: true },
  { _id: 'demo-customer-2', name: 'Cedar Valley Infrastructure', country: 'United States', category: 'Infrastructure', status: 'active', isDemo: true },
  { _id: 'demo-customer-3', name: 'Blue Mesa Process Works', country: 'Australia', category: 'Industrial', status: 'active', isDemo: true },
  { _id: 'demo-customer-4', name: 'Silver Fern Utilities', country: 'New Zealand', category: 'Utility', status: 'active', isDemo: true },
];

const demoAssets = [
  { _id: 'demo-asset-1', assetCode: 'DEMO-ASSET-001', category: 'gas_pipeline', customerId: demoCustomers[0], material: 'Carbon steel', status: 'active', location: { lat: 28.6139, lng: 77.209, description: 'Example North Delhi inspection zone' } },
  { _id: 'demo-asset-2', assetCode: 'DEMO-ASSET-002', category: 'water_pipeline', customerId: demoCustomers[1], material: 'Ductile iron', status: 'active', location: { lat: 28.7041, lng: 77.1025, description: 'Example treatment facility' } },
  { _id: 'demo-asset-3', assetCode: 'DEMO-ASSET-003', category: 'industrial_pipeline', customerId: demoCustomers[2], material: 'Stainless steel', status: 'active', location: { lat: 28.4595, lng: 77.0266, description: 'Example process works zone' } },
];

const demoBatches = [
  { _id: 'demo-batch-1', batchNumber: 'DEMO-BATCH-001', product: 'Example Repair Compound', expiryDate: '2028-12-31', qcStatus: 'released', quantity: 80, unit: 'kit', warehouse: 'Demo Warehouse North', isDemo: true },
  { _id: 'demo-batch-2', batchNumber: 'DEMO-BATCH-002', product: 'Fictional Surface Primer', expiryDate: '2028-06-30', qcStatus: 'quarantine', quantity: 40, unit: 'kit', warehouse: 'Demo Warehouse West', isDemo: true },
  { _id: 'demo-batch-3', batchNumber: 'DEMO-BATCH-003', product: 'Demo Reinforcement Wrap', expiryDate: '2027-09-30', qcStatus: 'released', quantity: 65, unit: 'kit', warehouse: 'Demo Warehouse North', isDemo: true },
];

const demoRepairs = [
  { id: 'demo-repair-1', _id: 'demo-repair-1', passportId: 'DEMO-RP-001', repairType: 'External wrap demonstration', customerId: demoCustomers[0], assetId: demoAssets[0], status: 'approved', installDate: '2026-09-10', qrToken: 'DEMO-QR-001', isDemo: true, approvals: [], events: [] },
  { id: 'demo-repair-2', _id: 'demo-repair-2', passportId: 'DEMO-RP-002', repairType: 'Leak clamp demonstration', customerId: demoCustomers[1], assetId: demoAssets[1], status: 'submitted', installDate: '2026-10-01', qrToken: 'DEMO-QR-002', isDemo: true, approvals: [], events: [] },
  { id: 'demo-repair-3', _id: 'demo-repair-3', passportId: 'DEMO-RP-003', repairType: 'Surface restoration demonstration', customerId: demoCustomers[2], assetId: demoAssets[2], status: 'draft', installDate: '2026-10-18', qrToken: 'DEMO-QR-003', isDemo: true, approvals: [], events: [] },
];

const demoProjects = [
  { _id: 'demo-project-1', projectCode: 'DEMO-PROJ-001', title: 'Northstar Pipeline Renewal Preview', customerId: demoCustomers[0], progress: 72, status: 'active', budgetCents: 12500000, endDate: '2026-12-28' },
  { _id: 'demo-project-2', projectCode: 'DEMO-PROJ-002', title: 'Cedar Valley Inspection Preview', customerId: demoCustomers[1], progress: 45, status: 'active', budgetCents: 8200000, endDate: '2027-01-15' },
];

const demoDocuments = [
  { _id: 'demo-document-1', title: 'DEMO Technical Datasheet', category: 'datasheet', isDemo: true },
  { _id: 'demo-document-2', title: 'DEMO Installation Procedure', category: 'manual', isDemo: true },
  { _id: 'demo-document-3', title: 'DEMO Inspection Report', category: 'inspection', isDemo: true },
];

const demoCertificates = [
  { _id: 'demo-cert-1', certId: 'DEMO-CERT-001', holderName: 'Example Trainee One', course: 'Demo Applicator Orientation', issuedAt: '2026-01-15', expiresAt: '2027-01-15', status: 'active', demoOnly: true, isDemo: true },
  { _id: 'demo-cert-2', certId: 'DEMO-CERT-002', holderName: 'Example Trainee Two', course: 'Demo Inspection Basics', issuedAt: '2026-04-10', expiresAt: '2027-04-10', status: 'active', demoOnly: true, isDemo: true },
];

const demoRequests = [
  { _id: 'demo-request-1', requestNumber: 'DEMO-RQ-001', title: 'Inspect external coating condition', description: 'Fictional customer request for an example site inspection.', customerId: demoCustomers[0], assetId: demoAssets[0], urgency: 'high', status: 'submitted', isDemo: true },
  { _id: 'demo-request-2', requestNumber: 'DEMO-RQ-002', title: 'Prepare repair work plan', description: 'Fictional request for demonstration planning only.', customerId: demoCustomers[1], assetId: demoAssets[1], urgency: 'normal', status: 'triaged', isDemo: true },
];

const demoWorkOrders = [
  { _id: 'demo-work-1', orderNumber: 'DEMO-WO-001', title: 'Inspect sample pipeline joint', customerId: demoCustomers[0], assetId: demoAssets[0], assignedTo: { _id: 'demo-field', name: 'Demo Field Engineer' }, status: 'scheduled', priority: 'high', isDemo: true },
  { _id: 'demo-work-2', orderNumber: 'DEMO-WO-002', title: 'Complete quality verification', customerId: demoCustomers[1], assetId: demoAssets[1], assignedTo: null, status: 'unassigned', priority: 'normal', isDemo: true },
];

const demoNotifications = [
  { _id: 'demo-notification-1', title: 'Inspection review requested', message: 'DEMO: Review the fictional quality inspection.', category: 'approval', createdAt: '2026-12-23T10:00:00.000Z', readAt: null, isDemo: true },
  { _id: 'demo-notification-2', title: 'Work order assigned', message: 'DEMO: A sample field task was assigned.', category: 'assignment', createdAt: '2026-12-22T14:30:00.000Z', readAt: '2026-12-22T15:00:00.000Z', isDemo: true },
];

const dashboardData = {
  customers: demoCustomers.length,
  assets: demoAssets.length,
  projects: demoProjects.length,
  workOrders: demoWorkOrders.length,
  pendingRequests: demoRequests.filter((item) => item.status === 'submitted').length,
  pendingInspections: 2,
  openTickets: 3,
  batchesReleased: demoBatches.filter((item) => item.qcStatus === 'released').length,
  documents: demoDocuments.length,
  certActive: demoCertificates.length,
  repairs: demoRepairs.length,
  repairsByStatus: [{ _id: 'draft', count: 1 }, { _id: 'submitted', count: 1 }, { _id: 'approved', count: 1 }],
  inventoryMovements: 5,
  certExpiring: 1,
  warrantyClaims: 2,
  projectTasks: 8,
  pending: 3,
  approved: 4,
};

const activity = [
  { _id: 'demo-audit-1', action: 'demo.login', userId: { name: 'Demo Preview User' }, createdAt: '2026-12-23T08:30:00.000Z' },
  { _id: 'demo-audit-2', action: 'demo.approval.requested', userId: { name: 'Demo Engineering Manager' }, createdAt: '2026-12-22T16:15:00.000Z' },
];

const operationalReport = {
  metrics: { overdueProjects: 1, overdueWorkOrders: 1, overdueTasks: 3, unassignedWorkOrders: 1, expiredBatches: 0, overBudgetProjects: 0 },
  details: {
    overdueProjects: demoProjects, overdueWorkOrders: demoWorkOrders, overdueTasks: [],
    unassignedWorkOrders: demoWorkOrders.filter((item) => !item.assignedTo),
    expiredBatches: [], overBudgetProjects: [],
  },
};

function jsonResponse(config, data, status = 200) {
  return Promise.resolve({ data, status, statusText: status === 200 ? 'OK' : 'Created', headers: {}, config });
}

export async function mockDemoRequest(config) {
  const method = String(config.method || 'get').toLowerCase();
  let url = String(config.url || '').split('?')[0];
  if (url.startsWith('/api/')) url = url.slice(4);
  if (method === 'get') {
    if (url === '/stats/dashboard') return jsonResponse(config, dashboardData);
    if (url === '/stats/audit' || url === '/platform/audit') return jsonResponse(config, activity);
    if (url === '/platform/dashboard') return jsonResponse(config, { companies: 1, activeCompanies: 1, users: DEMO_ACCOUNTS.length, activeUsers: DEMO_ACCOUNTS.length });
    if (url === '/platform/companies') return jsonResponse(config, [{ _id: 'demo-company', name: '3X Fictional Demonstration Engineering', status: 'active', isDemo: true }]);
    if (url === '/platform/users') return jsonResponse(config, DEMO_ACCOUNTS.map((account) => ({ _id: `demo-${account.key}`, name: `Demo ${account.name}`, email: account.email, status: 'active', isDemo: true })));
    if (url === '/platform/roles') return jsonResponse(config, DEMO_ROLES.map((item) => ({ _id: `demo-role-${item.key}`, key: item.key, name: item.name, permissions: item.permissions, isDemo: true })));
    if (url === '/platform/permissions') return jsonResponse(config, allPermissions.map((key) => ({ key, label: key.replace(/[._]/g, ' ') })));
    if (url === '/customers') return jsonResponse(config, demoCustomers);
    if (url === '/assets') return jsonResponse(config, demoAssets);
    if (url === '/batches') return jsonResponse(config, demoBatches);
    if (url === '/repairs') return jsonResponse(config, demoRepairs);
    if (url.startsWith('/repairs/') && url.endsWith('/qr')) return jsonResponse(config, { dataUrl: '' });
    if (url.startsWith('/repairs/')) {
      const repair = demoRepairs.find((item) => url.includes(item._id)) || demoRepairs[0];
      return jsonResponse(config, repair);
    }
    if (url === '/documents') return jsonResponse(config, demoDocuments);
    if (url.startsWith('/documents/') && url.endsWith('/revisions')) return jsonResponse(config, [{ _id: 'demo-revision-1', revision: 1, status: 'approved', originalName: 'DEMO-document.pdf' }]);
    if (url === '/certificates') return jsonResponse(config, demoCertificates);
    if (url === '/operations/requests') return jsonResponse(config, demoRequests);
    if (url === '/operations/request-customers') return jsonResponse(config, demoCustomers);
    if (url === '/operations/request-assets') return jsonResponse(config, demoAssets);
    if (url === '/operations/projects') return jsonResponse(config, demoProjects);
    if (url === '/operations/work-orders') return jsonResponse(config, demoWorkOrders);
    if (url === '/operations/inventory/movements') return jsonResponse(config, [
      { _id: 'demo-movement-1', movementNumber: 'DEMO-MOV-001', batchId: demoBatches[0], quantity: 12, warehouse: 'Demo Warehouse North', type: 'issue', createdBy: { name: 'Demo Warehouse Manager' } },
    ]);
    if (url === '/operations/inspections') return jsonResponse(config, [
      { _id: 'demo-inspection-1', inspectionNumber: 'DEMO-INSP-001', assetId: demoAssets[0], inspectorId: { name: 'Demo Quality Inspector' }, checklist: [{ label: 'Visual condition', result: 'pass' }], status: 'submitted' },
    ]);
    if (url === '/operations/support/tickets' || url === '/operations/warranty-claims') return jsonResponse(config, [
      { _id: 'demo-ticket-1', ticketNumber: 'DEMO-TK-001', claimNumber: 'DEMO-WR-001', subject: 'Example coating concern', description: 'Fictional support preview case.', customerId: demoCustomers[0], category: 'technical', status: 'open' },
    ]);
    if (url === '/operations/notifications') return jsonResponse(config, demoNotifications);
    if (url === '/enterprise/reports/operational') return jsonResponse(config, operationalReport);
    if (url === '/enterprise/map') return jsonResponse(config, { projects: demoProjects, assets: demoAssets });
    if (url === '/enterprise/safety') return jsonResponse(config, [{ _id: 'demo-safety-1', incidentNumber: 'DEMO-HSE-001', title: 'Demo permit review', status: 'open', severity: 'medium' }]);
    if (url === '/enterprise/maintenance-priorities') return jsonResponse(config, { priorities: [{ assetCode: 'DEMO-ASSET-001', risk: 'medium', recommendation: 'Demo inspection is due' }] });
    if (url === '/enterprise/inventory/batches' || url.includes('/enterprise/inventory/batches/')) return jsonResponse(config, { batches: demoBatches, movements: [], trace: [] });
    if (url === '/admin/users') return jsonResponse(config, DEMO_ACCOUNTS.map((account) => ({ _id: `demo-${account.key}`, name: account.name, email: account.email, roleId: { name: account.name }, status: 'active', workSkills: [], workerStatus: 'available', maxOpenWorkOrders: 5, isDemo: true })));
    if (url === '/admin/roles') return jsonResponse(config, DEMO_ROLES.map((item) => ({ _id: `demo-role-${item.key}`, key: item.key, name: item.name, permissions: item.permissions, isDemo: true })));
    if (url === '/admin/permissions') return jsonResponse(config, allPermissions.map((key) => ({ key, label: key.replace(/[._]/g, ' ') })));
    if (url === '/admin/departments') return jsonResponse(config, ['Engineering', 'Sales', 'Manufacturing', 'Inventory and Warehouse', 'Field Operations', 'Quality Assurance', 'Training', 'Customer Support', 'Procurement', 'Administration'].map((name, index) => ({ _id: `demo-department-${index}`, name, code: `DEMO-${index + 1}`, status: 'active' })));
    if (url.startsWith('/enterprise/projects/') && url.endsWith('/costs')) return jsonResponse(config, { entries: [], totalCents: 0, budgetCents: 12500000 });
  }
  if (method === 'post' || method === 'put' || method === 'patch' || method === 'delete') {
    if (url.endsWith('/read-all')) return jsonResponse(config, { ok: true });
    if (url.endsWith('/read')) return jsonResponse(config, { ok: true });
    if (url.endsWith('/review') || url.endsWith('/decision') || url.endsWith('/submit') || url.endsWith('/status') || url.endsWith('/accept') || url.endsWith('/convert') || url.endsWith('/assign') || url.endsWith('/release') || url.endsWith('/revoke') || url.endsWith('/approve')) return jsonResponse(config, { ok: true });
    if (url.includes('/offline-sync')) return jsonResponse(config, { ok: true, applied: 1, duplicate: false });
    if (url.startsWith('/documents/revisions/') && url.endsWith('/download')) return jsonResponse(config, new Blob(['DEMO DOCUMENT - NOT A REAL CERTIFICATE'], { type: 'application/pdf' }));
    return jsonResponse(config, { ok: true, id: `demo-created-${Date.now()}` }, method === 'post' ? 201 : 200);
  }
  return jsonResponse(config, {});
}

