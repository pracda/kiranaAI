# kiranaAI — Web app

Next.js (App Router) + TypeScript + Tailwind management workspace, sharing the
same backend and AI service as the mobile app.

## Run

```bash
cd web
npm install
npm run dev            # http://localhost:3000
```

Point at a live backend / AI service with env vars (defaults shown):

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080   # Java backend
NEXT_PUBLIC_AI_URL=http://localhost:8000    # AI service
```

Checks: `npm run lint`, `npx tsc --noEmit`.

## Structure

```
src/
├── app/
│   ├── layout.tsx            # providers (React Query + session)
│   ├── page.tsx              # redirect by auth state
│   ├── login/                # sign in / register
│   └── (app)/                # authenticated workspace (shell + guard)
│       ├── dashboard/        # W05 overview (live report + alerts)
│       ├── ai/               # W06 AI workspace (chat + confirm-to-record)
│       ├── sales/ inventory/ customers/ credit/ suppliers/
│       ├── purchases/ expenses/ reports/ subscription/ settings/
├── components/               # Shell (sidebar/topbar) + UI primitives
└── lib/                      # api client, AI client, session, hooks
```

## Data & auth

All data comes from the Java backend via `src/lib/api.ts`; auth uses JWT with the
token in `localStorage` and the active business sent as `X-Business-Id`. The AI
workspace calls the AI service and renders proposed actions as a review card —
confirming calls the backend's `ai-actions/confirm`, so the owner's click is what
executes the write.

## Implemented vs. pending

**Implemented:** login/register, app shell with sidebar + business switcher,
dashboard, AI workspace (propose → confirm), and live tables for inventory,
customers, credit, sales, suppliers, purchases, expenses, plus reports,
subscription and settings.

**Pending (next):** create/edit forms on the web (records are read + AI-driven for
now), global search, notifications, responsive polish, and the onboarding
business-setup flow beyond the first-business prompt.

> Note: in `next dev` there is a Next 16 prerender warning about `Date.now()` from
> React Query's client — dev-only and non-blocking; to be cleaned up.
