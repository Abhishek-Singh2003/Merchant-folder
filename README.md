# Merchant Management + Admin Portal

Production-grade Spring Boot 3 backend for fintech-style merchant onboarding, KYC review, merchant dashboard, refunds, settlements, admin workflows, RBAC, audit, and security controls.

## Stack

- Java 17, Spring Boot 3, Spring Security 6
- MySQL with Flyway migrations
- JWT auth with permission authorities
- Redis-ready cache/rate-limit layer
- Maven, Docker, Docker Compose
- Testcontainers integration tests

## Run Locally

```bash
docker compose up --build
```

The default local database is MySQL:

- Database: `merchant`
- Username: `root`
- Password: `Singh@123`

Set a strong JWT secret before running outside local development:

```bash
export JWT_SECRET="replace-with-at-least-512-bits-of-random-secret-material"
```

The backend starts on `http://localhost:8080` for local development and serves the built React app from the same port. Set `REQUIRE_HTTPS=true` in production.

## Frontend

The React frontend lives in `frontend/`.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` to the backend target configured in `frontend/vite.config.ts`.

Production build:

```bash
cd frontend
npm run build
```

To serve the frontend from Spring Boot, copy `frontend/dist` into `src/main/resources/static` and run the backend. The Dockerfile does this automatically during image builds.

## Main APIs

- `POST /api/auth/login`
- `POST /api/merchants`
- `PUT /api/merchants/{merchantId}/business`
- `POST /api/merchants/{merchantId}/bank`
- `POST /api/merchants/{merchantId}/directors`
- `POST /api/merchants/{merchantId}/documents`
- `POST /api/merchants/{merchantId}/submit`
- `GET /api/merchants/{merchantId}/dashboard/transactions`
- `POST /api/merchants/{merchantId}/dashboard/refunds`
- `GET /api/merchants/{merchantId}/dashboard/settlements.csv`
- `GET /api/merchants/{merchantId}/dashboard/kpis`
- `GET /api/admin/merchants/approval-queue`
- `POST /api/admin/merchants/{merchantId}/approve`
- `POST /api/admin/merchants/{merchantId}/reject`
- `POST /api/admin/merchants/{merchantId}/impersonations`

## Security Notes

- RBAC is permission-based via authorities and `@PreAuthorize`; controllers do not check role-name strings.
- BCrypt strength is configured at 12 or higher.
- PAN/VPA/account values are masked or hashed before storage/response where applicable.
- Audit logs include actor, action, time, IP, before, and after, and are append-only at the database level.
- Secrets are sourced from environment variables in `application.yml`.
- Refunds require `Idempotency-Key` and are protected by a unique constraint plus transaction locking.

## Tests

```bash
mvn test
```

The integration suite uses Testcontainers PostgreSQL and includes RBAC denial, audit append-only, and concurrent refund idempotency coverage.

## Seed Users

Seed users are created by Flyway. The stored hashes are demo-only and must be replaced in real environments.

- `super.admin@example.com`
- `merchant.owner@example.com`
