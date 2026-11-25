# kiranaAI — AI orchestration service

Python + FastAPI service that answers a shop owner's questions about their
business in Nepali, English, or mixed language, grounded in real backend data.

**Phase 4 (read capabilities).** The assistant can read inventory, credit (udhar),
sales, expenses, and suppliers through controlled backend tools. Write actions
(record a sale, etc.) are Phase 5 and are intentionally not available here.

## Hard boundaries (PRD §7.4)

- **No database access.** The service holds no DB credentials and runs no SQL. It
  reads data only through the Java backend's HTTP read endpoints (`backend_client.py`).
- **Tenant identity is never from the model.** The business and user come from the
  request headers (`Authorization`, `X-Business-Id`), are forwarded verbatim to the
  backend (which re-validates membership), and are injected into every tool call
  server-side. Tool input schemas contain only non-tenant parameters, so the model
  cannot point a tool at another business.
- **Backend figures are authoritative.** Tools never invent products, customers,
  amounts, or totals; the system prompt forbids fabrication and requires saying so
  when data is missing.

## Run

```bash
cd ai-service
python -m venv .venv
./.venv/Scripts/python -m pip install -r requirements-dev.txt   # Windows
# source .venv/bin/activate && pip install -r requirements-dev.txt   # macOS/Linux

uvicorn app.main:app --port 8000
```

- Health: `GET http://localhost:8000/health` → `{"status":"ok","provider":"stub|anthropic"}`
- Chat: `POST http://localhost:8000/ai/chat`

```bash
curl -s http://localhost:8000/ai/chat \
  -H "Authorization: Bearer <user-access-token>" \
  -H "X-Business-Id: <business-uuid>" \
  -H "Content-Type: application/json" \
  -d '{"message":"kun saman kam cha?"}'
```

Tests (offline, no key or backend needed — the backend is mocked):

```bash
./.venv/Scripts/python -m pytest -q
```

## Providers

- **stub** (default when no API key): deterministic keyword routing to one read
  tool, grounded answers formatted from backend data. Runs fully offline.
- **anthropic**: Claude with a tool-use loop. Set `KIRANA_AI_ANTHROPIC_API_KEY`
  (and optionally `KIRANA_AI_MODEL`). See `.env.example`.

## Layout

```
app/
├── main.py              # FastAPI app: /health, /ai/chat
├── config.py            # settings (backend URL, provider, model)
├── context.py           # RequestContext — tenant identity from headers
├── backend_client.py    # HTTP client to the Java backend (the only data path)
├── tools.py             # read tools + registry (tenant params injected, not modelled)
└── orchestrator/        # stub + Claude providers behind one contract
```
