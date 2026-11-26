# kiranaAI — Security review checklist

A pre-production checklist mapped to how the system is built. Items marked
**[done]** are implemented and tested; **[todo]** are required before launch.

## Authentication & sessions
- [done] Passwords hashed with BCrypt; never stored or logged in plaintext.
- [done] Stateless JWT access tokens (15 min) + refresh tokens; refresh tokens
  cannot be used as access tokens (enforced and tested).
- [done] `JWT_SECRET` must be ≥32 bytes and is environment-supplied.
- [todo] Account lockout / step-up on repeated failures beyond rate limiting.
- [todo] Email/phone verification before activation.

## Tenant isolation (multi-business)
- [done] Every tenant record carries `business_id`; all queries filter by it.
- [done] Active business comes from the validated `X-Business-Id` header, checked
  against `business_membership` server-side — never trusted from the client/model.
- [done] Cross-tenant access is covered by automated tests (products, sales,
  customers, AI actions). A user cannot read another business by id or by header.
- [todo] Periodic automated IDOR sweep across all endpoints in CI.

## AI safety
- [done] The AI service holds no DB credentials and runs no SQL; it calls scoped
  backend tools only.
- [done] The model never supplies tenant identity; it is injected from the request
  context. Tool schemas carry only non-tenant parameters.
- [done] Business-changing actions require explicit owner confirmation; proposals
  expire (10 min), are re-validated at execution, are idempotent, and are audited.
- [done] The AI never computes authoritative totals — the backend does.

## Data integrity
- [done] Money as exact decimals; append-only ledgers (customer/supplier);
  corrections are new entries, not edits.
- [done] Atomic sale/purchase transactions; idempotency keys prevent duplicates.
- [done] Audit log for AI-driven writes (actor, action, entity, outcome).
- [todo] Extend audit coverage to all sensitive mutations and exports.

## Transport, input & secrets
- [done] DTO validation at API boundaries; consistent error responses (no stack
  traces leaked).
- [done] CORS restricted to known origins; bearer tokens, not cookies.
- [done] Rate limiting on unauthenticated auth endpoints.
- [todo] TLS everywhere (terminate at the load balancer); HSTS.
- [todo] Secrets in a managed secret store; rotate `JWT_SECRET` and DB creds.
- [todo] Dependency and container image scanning in CI.

## Operations
- [done] Health endpoint, Prometheus metrics, correlation IDs, structured logs.
- [todo] Centralised log aggregation and alerting.
- [todo] Tested backup/restore and a defined data region.
- [todo] Retention & account/business deletion policy.
- [todo] External penetration test before the pilot.
