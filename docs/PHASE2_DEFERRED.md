# Phase 2 — Deferred Modules

All admin modules now talk to tcs-api. Notifications (Dec 2026) sends through
`POST /api/notifications/send` and reads history from `GET /api/notifications/admin/sent`;
Outreach is wired to `/api/outreach/*`.

## What exists today

- QR per-code analytics: `GET /api/qr/:id/analytics` (wired in Phase 5)
- Dashboard KPIs, charts, and activity feed: `GET /api/analytics/dashboard` (wired in Phase 2b)
- Analytics page KPIs, charts, funnel, top events: `GET /api/analytics/summary` (wired with S20)
- Outcome log on `/analytics`: `GET /api/outcomes`
- Pending approvals widget: `GET /api/members/pending` (separate query from dashboard stats)

## Partial gaps (Phase 2b)

These sub-features remain limited until additional tcs-api endpoints ship:

| Area | Wired today | Blocked on |
|------|-------------|------------|
| Dinner credit ledger | `POST /api/dinners/credits` adjust by member | `GET` admin list of all member balances |
| Analytics custom date range | 7d / 30d / 90d via `GET /api/analytics/summary?range=` | Custom date picker UI + `fromDate`/`toDate` params |
| Payment refunds | Read-only payment history | No refund POST endpoint |
