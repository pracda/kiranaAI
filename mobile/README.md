# kiranaAI — Mobile app

React Native + TypeScript (Expo SDK 58, Expo Router). Fast daily operations, voice
and text AI assistant, and quick review — built to the UI/UX prototype (M01–M26).

## Run

```bash
cd mobile
npm install
npx expo start        # then press a (Android), i (iOS), or w (web)
npx expo start --web  # open directly in a browser
```

Point at a live backend with an env var (defaults to `http://localhost:8080`, or
`10.0.2.2:8080` on Android emulators):

```bash
EXPO_PUBLIC_API_URL=https://your-backend npx expo start
```

Checks:

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
```

## Structure

```
src/
├── app/                 # Expo Router routes (file = screen)
│   ├── _layout.tsx      # providers (session, safe-area) + root stack
│   ├── index.tsx        # M01 Splash
│   ├── welcome.tsx      # M02 Welcome
│   ├── register.tsx     # M03 Create account
│   ├── setup.tsx        # M04 Business setup
│   ├── switch.tsx       # M05 Business switcher
│   └── (tabs)/          # app shell: header + bottom tabs, auth-guarded
│       ├── index.tsx    # M06 Home dashboard
│       ├── stock.tsx    # M09 Inventory
│       ├── ai.tsx       # M07 AI assistant (action-review card)
│       ├── ledger.tsx   # M15/M16/M18 Sales · Credit · Expenses
│       └── reports.tsx  # M22 Reports
├── components/          # design-system: Button, Card, Field, ListRow, Chip, …
├── theme/               # tokens (colors/spacing/type) + NPR formatting
├── data/                # session store + typed mock dataset (prototype content)
└── api/                 # typed client for the Phase 1 backend (auth, businesses)
```

## Design system

Tokens live in `src/theme/theme.ts`: deep-green brand on a light canvas, white
cards, bold headings, and status accents (low-stock amber, overdue/credit).
Money is rendered in the South-Asian grouping used in the prototype
(`formatNpr`, e.g. `NPR 4,25,000`).

## Data

Auth and businesses call the real backend via `src/api`. Phase 2 records
(products, sales, customers, credit, expenses, suppliers, tasks) use the typed
mock dataset in `src/data/mockData.ts` until those backend endpoints exist. The
session store (`src/data/session.tsx`) gates onboarding vs. the app and holds the
active business; "I already have an account" enters a demo session so the app
runs without a server.

## Implemented vs. pending

**Implemented:** onboarding (M01–M05), app shell + bottom tabs, Home (M06),
AI assistant with the confirm/cancel action-review card (M07), Inventory (M09),
Ledger hub — Sales/Credit/Expenses (M15/M16/M18), Reports (M22).

**Pending (next):** conversation history (M08), product details/add/movement
(M10–M12), customer list/detail (M13–M14), sale creation (M17), purchases &
suppliers (M19–M20), tasks (M21), notifications (M23), settings (M24),
subscription (M25), add-business (M26), real login screen + token persistence,
and wiring records to the backend as Phase 2 lands.
