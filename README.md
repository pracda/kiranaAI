# kiranaAI

**A personalized AI business manager for small businesses — Nepal-first.**

kiranaAI lets a shop owner understand and run day-to-day operations through natural
voice and text conversations, while the backend stays the authoritative source of
truth for all financial, inventory, and operational records. Every business-changing
action requires explicit owner confirmation.

> Full product requirements and the phased delivery plan live in
> [`docs/content.md`](docs/content.md).

---

## Monorepo layout

| Path          | Stack                         | Purpose                                                        |
| ------------- | ----------------------------- | -------------------------------------------------------------- |
| `backend/`    | Java 21 + Spring Boot         | Core modular monolith: auth, tenancy, business logic, audit    |
| `ai-service/` | Python + FastAPI              | AI orchestration (intent, context, model/speech) — scaffold    |
| `web/`        | Next.js + TypeScript          | Web management workspace — scaffold                            |
| `mobile/`     | React Native + TypeScript     | Mobile daily-ops app — scaffold                               |
| `infra/`      | Docker Compose                | Local Postgres + Redis for development                         |
| `docs/`       | Markdown                      | PRD, architecture decision records                            |

The AI service **never** connects directly to PostgreSQL or runs unrestricted
queries. It calls narrowly scoped backend tools. The Java backend is authoritative
for all stock, balances, totals, and reports.

---

## Current status — Phase 1: Identity, business & tenant foundation

Implemented in `backend/`:

- User registration, login, and stateless JWT sessions (access + refresh tokens)
- Business creation and multi-business membership (`OWNER` role to start)
- Active-business selection via `X-Business-Id`, validated against membership
- Tenant-aware access control — a user cannot reach a business they don't belong to
- Subscription / Plan model scaffolding (per business)
- Flyway migration for the identity + tenant schema (PostgreSQL)
- Automated tenant-isolation tests

See [`backend/README.md`](backend/README.md) for how to run it.

---

## Quick start (backend + infra)

```bash
# 1. Start Postgres + Redis
cd infra
docker compose up -d

# 2. Run the backend (uses the local profile)
cd ../backend
mvn spring-boot:run

# 3. API is available at http://localhost:8080
#    OpenAPI UI:        http://localhost:8080/swagger-ui.html
```

Run the backend test suite (no Docker needed — tests use an in-memory database):

```bash
cd backend
mvn test
```

---

## Delivery phases

Phase 0 foundation → **Phase 1 identity/tenancy (in progress)** → Phase 2 core
records → Phase 3 web/mobile UX → Phase 4 AI read → Phase 5 AI write + voice →
Phase 6 reports/hardening → Phase 7 Nepal pilot. Full detail in the PRD.
