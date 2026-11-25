# ADR 0001 — Architecture foundations

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

kiranaAI is a Nepal-first AI business manager for small shops. The core system must
be understandable and maintainable by a small team, keep strict tenant isolation,
and treat the backend as the authoritative source of truth. The AI must never touch
the database directly.

## Decisions

1. **Modular monolith** for the core backend (Java 21 + Spring Boot), split into
   bounded modules (`auth`, `business`, `subscription`, `common`) that can later be
   extracted into services if scale demands it.
2. **Separate AI orchestration service** (Python + FastAPI) that calls narrowly
   scoped backend tools over HTTP. It has no database credentials.
3. **PostgreSQL** as the primary store, **Redis** for cache / short-lived state,
   **S3-compatible** object storage for attachments.
4. **Stateless JWT auth** — short-lived access tokens + longer-lived refresh tokens.
   No server-side session store required for authentication in Phase 1.
5. **Active business selected per request** via the `X-Business-Id` header, always
   validated against `BusinessMembership` on the server. Tenant identity is never
   trusted from client/model-supplied values alone.
6. **UUID primary keys**, exact `DECIMAL` for money, timestamps stored in UTC and
   rendered in `Asia/Kathmandu`. Default currency `NPR`, explicit on monetary rows.
7. **Flyway** for versioned schema migrations against PostgreSQL. Tests run against
   an in-memory database with JPA-generated schema, so `mvn test` needs no Docker.

## Consequences

- Clear module boundaries now; service extraction stays an option, not a commitment.
- Auth scales horizontally without sticky sessions.
- Every tenant-scoped query must go through the shared tenant guard — enforced in
  the backend, not hidden in the UI.
