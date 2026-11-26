# kiranaAI — Operations runbook

Practical steps for running and operating the backend. Pre-production; adapt to
your hosting before launch.

## Services & ports

| Service     | Port | Notes                                             |
| ----------- | ---- | ------------------------------------------------- |
| Backend     | 8080 | Spring Boot (auth, tenancy, records, AI actions)  |
| AI service  | 8000 | FastAPI orchestration (read + propose)            |
| PostgreSQL  | 5432 | Source of truth                                   |
| Redis       | 6379 | Cache / short-lived state                         |
| Metro (dev) | 8081 | Expo dev server for the mobile app                |

Start infra: `cd infra && docker compose up -d`. Stop: `docker compose down`.

## Health & observability

- **Liveness/readiness:** `GET /actuator/health` (public). Returns `UP` when the
  app and its datasource are reachable.
- **Metrics:** `GET /actuator/metrics` (authenticated) and
  `GET /actuator/prometheus` (public scrape endpoint) for Prometheus/Grafana.
  Metrics are tagged `application=kiranaai-backend`.
- **Correlation IDs:** every response carries `X-Correlation-Id` (generated if not
  supplied). It is in the log MDC (`[<id>]` in the console pattern) — grep logs by
  it to trace a single request across the stack. Clients should forward it to the
  AI service and back.

## Database migrations

Flyway runs on startup (`V1`–`V6` in `backend/src/main/resources/db/migration`).
Migrations are forward-only; never edit an applied migration — add a new one.
Current schema version: `flyway_schema_history` table, or the boot log line
"now at version vN".

## Backup & restore (Postgres)

```bash
# Backup (run on a schedule; store off-site)
docker exec kiranaai-postgres pg_dump -U kiranaai kiranaai > backup-$(date +%F).sql

# Restore into a fresh database
docker exec -i kiranaai-postgres psql -U kiranaai -d kiranaai < backup-YYYY-MM-DD.sql
```

Test restores regularly in a staging environment. Before production, define RPO/RTO
and a backup region.

## Rate limiting

Unauthenticated auth endpoints (`/auth/login`, `/auth/register`) are rate-limited
per IP (`kiranaai.security.rate-limit.auth-per-minute`, default 30; disable with
`kiranaai.security.rate-limit.enabled=false`). The limiter is in-memory — replace
with a Redis-backed limiter when running more than one instance.

## Secrets

- `JWT_SECRET` (≥32 bytes) must be set in every real environment.
- `DB_URL` / `DB_USER` / `DB_PASSWORD` for the database.
- AI service: `KIRANA_AI_BACKEND_URL`, and `KIRANA_AI_ANTHROPIC_API_KEY` to enable
  Claude (otherwise the offline stub is used).
  Never commit secrets; use the platform's secret store.

## Common incidents

- **Login failures spike / 429s:** likely credential stuffing. Check the rate-limit
  logs by correlation id; consider lowering the per-minute limit.
- **Schema validation fails on boot:** an entity/migration mismatch. Compare the
  failing table to its migration; add a corrective migration.
- **AI answers look wrong:** confirm the AI service points at the right backend and
  that the user's token/business headers are forwarded; the backend is the source
  of truth, so verify the record directly via the API.
