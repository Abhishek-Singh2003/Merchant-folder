# STATUS

## Completed

- Maven/Spring Boot 3 project structure
- MySQL Flyway schema and seed data
- Merchant onboarding with business, bank, director, document upload, duplicate PAN/GST detection, GST expiry flag, and status transitions
- Merchant dashboard transaction filtering, pagination, refund idempotency, KPI API, and CSV settlement streaming
- Admin approval queue, review actions, risk flags, settlement trigger, block/unblock, reset 2FA, impersonation session
- Permission-based RBAC with Spring Security 6 and JWT
- Append-only audit trail enforced by PostgreSQL triggers
- Security controls for masking, BCrypt strength, secure cookies, HSTS, CSRF, env-backed secrets, login rate limiting, and 2FA hooks
- Unit and integration test classes, including Testcontainers PostgreSQL
- React/TypeScript frontend with MUI, React Query, Axios, React Router, Formik/Yup, JWT auth context, RBAC route guards, onboarding wizard, dashboard, webhooks, admin portal, audit view, and impersonation banner
- Backend CORS configuration for `localhost:5173`, SPA fallback routing, and bundled frontend static assets for same-origin serving from Spring Boot

## Production Follow-Ups

- Replace mock virus scanning with a real malware scanning service.
- Replace local document storage with encrypted object storage and signed URLs.
- Integrate a real payment processor/refund rail and settlement orchestration.
- Move tokenization to a PCI-scoped vault service and keep this app outside cardholder-data scope.
- Add Redis-backed distributed login rate limiting for multi-instance deployment.
- Add materialized view refresh scheduling or event-driven KPI rollups.
- Add route-level lazy loading to split the frontend bundle for faster first paint.
