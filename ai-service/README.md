# kiranaAI — AI orchestration service (scaffold)

Python + FastAPI service that handles intent/entity extraction, business-scoped
context assembly, and model/speech provider calls. It is built in **Phase 4+**.

## Hard boundaries (see PRD §7.4)

- No direct PostgreSQL access and no database credentials.
- No SQL execution and no unrestricted operations.
- All reads/writes go through narrowly scoped, authenticated backend tools.
- Every backend tool call carries authenticated user + selected-business context
  from trusted server-side state — never a tenant id supplied only by the model.
- Backend validation and calculations are authoritative; the AI never computes
  authoritative financial totals.

This directory is intentionally a placeholder until Phase 4.
