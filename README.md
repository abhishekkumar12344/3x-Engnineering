# 3X Engineering repair traceability platform

The frontend is a React/Vite client for the Express/MongoDB application in `../../Backend`.
Operational pages are permission-aware and use the `/api/operations` API:

- `/requests` — customer request triage and work-order conversion, including asset selection when an accepted request has none
- `/projects` — project and task tracking
- `/work-orders` — field assignments, skill/capacity/availability-aware worker recommendations, scheduled-overlap checks, and completion review
- `/inventory` — material movement ledger
- `/quality` — inspection submission and independent review
- `/support` — support tickets and warranty claims
- `/notifications` — user-scoped notifications
- `/map` — company/department-scoped asset and project coordinates
- `/field-offline` — cached assigned work orders and queued field status updates
- `/safety` — HSE hazard, incident, and near-miss workflow
- `/maintenance` — transparent maintenance planning indicators
- `/inventory-trace` — batch movement and repair-passport traceability
- `/project-costs` — append-only project actual-cost ledger and budget comparison
- `/reports` — locally generated operational snapshot

Company Admins can maintain employee work skills, availability (`available`, `busy`, or `unavailable`), and the configured maximum number of open work orders from the employee administration page. The dispatch API validates these values and checks overlapping work-order time windows when both start and end are scheduled. This does not model shifts, leave, travel time, or certification validity.

The operational report surfaces records whose stored due/end dates are past, unassigned work orders, expired positive-stock batches, zero-stock batches, and recorded cost totals exceeding a positive configured project budget. Counts are based on current database fields and statuses; they are not forecasts or company-defined SLA rules.

## Local demo preview

Use only a local MongoDB instance and the dedicated `3x_demo` database. Follow
[`../../Backend/DEMO_ACCOUNTS.md`](../../Backend/DEMO_ACCOUNTS.md) for fictional accounts and safe, repeatable demo seeding.

Start the API from `Backend` in PowerShell with environment-only local credentials:

```powershell
$env:NODE_ENV = 'development'
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/3x_demo'
$env:JWT_ACCESS_SECRET = 'local-demo-only-access-secret'
$env:JWT_REFRESH_SECRET = 'local-demo-only-refresh-secret'
$env:CORS_ORIGINS = 'http://localhost:5173'
$env:PORT = '4001'
npm run dev
```

In another terminal, start the frontend from `Frontend/3x eng`:

```powershell
$env:VITE_API_PROXY_TARGET = 'http://127.0.0.1:4001'
npm run dev -- --host localhost --port 5173
```

Never use the documented demo credentials or secrets outside local development.

## Enterprise capabilities and boundaries

- The map returns tenant-scoped WGS84 GeoJSON and draws a coordinate plot. Per the
  local configuration choice, it does not load external map tiles or send asset
  coordinates to a map provider.
- Asset QR lookups require authentication and the `assets.qr.view` permission.
  Tokens are not included in ordinary asset-list responses.
- The field workspace caches assigned work orders and queues start/completion-review
  events in browser IndexedDB. It does not approve completion offline. GPS is only
  requested when the user explicitly enables the location checkbox. Use a managed
  device; queued notes and the cached work-order subset remain in that browser.
- HSE records are tenant-scoped and audited. Review/closure requires a different
  user than the reporter, a closure rationale, and a valid state transition.
- Maintenance priorities are transparent rules over existing inspection, work-order,
  asset-status, and configured-criticality records. They are planning indicators,
  not a trained predictive model, engineering decision, or safety assessment.
- Inventory traceability includes a ledger opening quantity from `traceStartedAt`;
  legacy records without that baseline are explicitly marked unreconciled/unknown.
- Project costs are append-only and compared with the configured project budget.
  Demo values use USD units; configure a currency policy before production use.
- Reports use local database-backed templates and are explicitly marked
  `aiGenerated: false`. No report contents are sent to an AI provider. A real LLM
  integration needs a separately selected and configured provider.

The offline application shell is registered in production builds. Service workers
require localhost or HTTPS. External tiles, AI, malware scanning, email, and object
storage are not enabled by this local configuration.
External email, map/GPS, malware scanning, and object-storage integrations require
approved service configuration and credentials; they are not simulated as production services.

## Checks

```powershell
npm run lint
npm run build
```

Backend tests and build are run from `../../Backend` with `npm test` and `npm run build`.
