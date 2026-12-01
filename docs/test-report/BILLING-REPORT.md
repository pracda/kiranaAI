# kiranaAI — Subscription Billing: Test Report

**Feature:** Subscription billing (payment-gateway checkout + plan gating)
**Date:** 2026-12-01
**Build:** commit `46d3ffa` (+ migration fix, see §2)
**Environment:** live full stack — Spring Boot backend on `:8080`, PostgreSQL 16 (Docker) on `:5432`, Redis 7, payment provider = `sandbox` (offline).

---

## 1. Scope

This report verifies the billing feature end to end against a **live** backend and a **real PostgreSQL** database (not just the in-memory test suite). It covers:

1. The Flyway `V7` migration applying on an existing (non-empty) database.
2. Every billing API behaviour: trial start, plan listing with limits, checkout, verify, idempotency, the "no free paid-plan" rule, free downgrade, the payment ledger.
3. Plan gating (product limit) blocking creation and being freed by an upgrade.
4. The subscription UI (mobile app).

**Result: all checks passed.** One real bug was found *and fixed* during live testing (see §2).

---

## 2. Bug found & fixed during this test

**Migration `V7` left a pre-existing FREE plan at the wrong limit.**
The dev database already had a `FREE` plan row. `V7` seeded FREE with
`INSERT … ON CONFLICT (code) DO NOTHING`, so for an *existing* FREE row the new
limit columns kept their column default (`-1` = unlimited) instead of `40`.
A production database that already had a FREE row would have shipped an
effectively unlimited free tier.

**Fix:** `V7` now `UPDATE`s the limits for every tier (FREE/BASIC/PRO) explicitly
after the insert, so the values are correct whether the plan was just inserted or
already existed. Re-verified live (see §3).

---

## 3. Migration verification (live PostgreSQL)

Database already had migrations `V1`–`V6` applied and a pre-existing `FREE` row.

| Check | Result |
|---|---|
| `V7` recorded in `flyway_schema_history`, `success = t` | ✅ |
| `FREE` limits after migrate | ✅ `product=40, staff=1, ai=20` (corrected from `-1`) |
| `BASIC` limits | ✅ `product=500, staff=3, ai=500` |
| `PRO` limits | ✅ `product=-1, staff=-1, ai=-1` (unlimited) |
| `subscription_payment` table + indexes created | ✅ (distinct from the existing `payment` table for sale payments) |

```
 version |       description       | success
---------+-------------------------+---------
 7       | billing and plan limits | t

 code  | price_amount | product_limit | staff_limit | ai_monthly_quota
-------+--------------+---------------+-------------+------------------
 FREE  |       0.0000 |            40 |           1 |               20
 BASIC |     499.0000 |           500 |           3 |              500
 PRO   |    1499.0000 |            -1 |          -1 |               -1
```

---

## 4. API behaviour — every feature, live

Each row was exercised with real HTTP calls against `:8080`. Full transcript in §7.

| # | Feature | Edge/behaviour | Result |
|---|---|---|---|
| T1 | **Trial on signup** | New business auto-starts `TRIALING` on `FREE` | ✅ `TRIALING/FREE` |
| T2 | **Plans + limits** | `GET /plans` returns 3 tiers incl. limits | ✅ 3 plans with limits |
| T3 | **No free paid plan** (security) | `POST /subscription {PRO}` rejected | ✅ `400` "Paid plans require payment…" |
| T4 | **Checkout** | `POST /subscription/checkout {PRO}` | ✅ `PENDING` + `paymentId` + hosted-pay `paymentUrl` |
| T5 | **Verify → activate** | `POST /subscription/verify` | ✅ `COMPLETED` → subscription `ACTIVE/PRO`, 30-day period |
| T6 | **Idempotency** | verify the same payment twice | ✅ second call `200`, stays `COMPLETED`, no double-apply |
| T7 | **Free downgrade** | `POST /subscription {FREE}` | ✅ switches to `ACTIVE/FREE` |
| T8 | **Payment ledger** | row persisted in Postgres | ✅ `sandbox COMPLETED PRO NPR 1499.0000` |
| T9 | **Plan gating** | FREE product limit blocks; upgrade frees it | ✅ 3rd product `403 PLAN_LIMIT`; after upgrade `201` |

---

## 5. Automated test suite

`mvn test` — **26/26 green** (was 24; +2 for billing):

- `BillingFlowTest`: checkout → verify → activate, idempotent re-verify, paid
  direct-switch rejected, product gating blocked-then-freed-by-upgrade.
- `SubscriptionLifecycleTest`: updated so the PRO upgrade goes through checkout → verify.

Both clients (`web`, `mobile`) typecheck clean (`tsc --noEmit`).

---

## 6. UI (mobile app)

Screenshots below from the mobile Subscription screen (`M25`), signed in as a
live account against the running backend.

**Plans with per-tier limits — business on the FREE trial:**

![Plans with limits](billing-img/01-plans-with-limits.jpg)

- Current plan badge: **FREE · TRIALING**
- Free: 40 products · 1 staff · 20 AI msgs/mo
- Basic: NPR 499/mo — 500 products · 3 staff · 500 AI msgs/mo
- Pro: NPR 1,499/mo — Unlimited everything

**After tapping "Upgrade to Pro" (checkout → verify ran, sandbox auto-confirmed):**

![Upgraded to Pro, active](billing-img/02-upgraded-to-pro-active.jpg)

- Pro now shows **CURRENT PLAN · ACTIVE**
- Free becomes a downgrade option ("Switch to Free")

**Web app — same screen, after the hydration fix below:**

![Web subscription page](billing-img/03-web-subscription.jpg)

> **Web hydration bug — found during this test and fixed.** The Next.js web UI
> was stuck on "Loading…" on every route. Root cause: `cacheComponents: true`
> in `next.config.ts` enabled Next 16's strict static-shell prerender, which
> rejects runtime values like `Date.now()` in the client provider tree
> (TanStack Query / session), breaking hydration app-wide. This is an
> authenticated client SPA with no static shell and no `use cache` usage, so
> the option was removed. Verified after the fix: all routes return `200`, the
> dev-server log shows **zero** `Date.now` prerender errors, and login →
> dashboard → subscription all render (screenshot above).

---

## 7. Appendix — raw API transcript

```
### T1. New business starts on FREE trial (the seed-bug fix)
subscription: {"status":"TRIALING","plan":{"code":"FREE","productLimit":40,"staffLimit":1,"aiMonthlyQuota":20}}
PASS | new business is TRIALING on FREE

### T3. Direct switch to a PAID plan is rejected (no free Pro)
HTTP 400 | {"code":"BAD_REQUEST","message":"Paid plans require payment. Start a checkout to upgrade to Pro."}
PASS | paid direct-switch blocked (400)

### T4. Checkout a paid plan (PRO) -> PENDING payment + pay URL
checkout: {"paymentId":"e46a80bb-…","provider":"sandbox","status":"PENDING",
           "paymentUrl":"…/subscription/callback?sandbox=1&providerRef=sbx_…&order=po_…",
           "providerRef":"sbx_d613b6b49e994ac9b398"}
PASS | checkout PENDING with paymentId + paymentUrl

### T5. Verify payment -> COMPLETED and subscription ACTIVE on PRO
verify: {"status":"COMPLETED","subscription":{"status":"ACTIVE","plan":{"code":"PRO",…},
         "currentPeriodStart":"2026-12-01T13:20:40Z","currentPeriodEnd":"2026-12-31T13:20:40Z"}}
PASS | verify COMPLETED -> ACTIVE/PRO

### T6. Verify again is idempotent (no double-apply, no error)
HTTP 200 | {"status":"COMPLETED",…same period…}
PASS | idempotent re-verify stays COMPLETED

### T7. Free downgrade via direct switch is allowed
downgrade: {"status":"ACTIVE","plan":{"code":"FREE",…}}
PASS | free downgrade works

### T8. Payment ledger row persisted in Postgres
   sandbox COMPLETED PRO NPR 1499.0000

### T9. Product gating: FREE limit blocks, upgrade frees it
  (temporarily set FREE.product_limit=2 for a deterministic demo, restored after)
  product 1 -> HTTP 201
  product 2 -> HTTP 201
  product 3 -> HTTP 403 | code=PLAN_LIMIT
PASS | 3rd product blocked with PLAN_LIMIT (403)
  after upgrade, product 3 -> HTTP 201
PASS | gating freed after upgrade to PRO
```

---

## 8. Going live with real payments

The flow runs today on the **sandbox** provider with no keys. To collect real
money in Nepal, set:

```
BILLING_PROVIDER=khalti
KHALTI_SECRET_KEY=<live or test secret from a Khalti merchant account>
KHALTI_BASE_URL=https://a.khalti.com/api/v2   # or the sandbox base
BILLING_RETURN_URL=https://<app>/subscription/callback
```

No code change is required — the `KhaltiPaymentProvider` is selected by config.
eSewa/Fonepay can be added as additional `PaymentProvider` beans later.
