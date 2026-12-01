-- kiranaAI billing: plan entitlement limits, a FREE plan (new businesses start a
-- trial on it), and a payment ledger for gateway checkouts (Khalti/eSewa/sandbox).

-- 1. Per-plan limits. -1 means unlimited.
ALTER TABLE plan ADD COLUMN product_limit     INTEGER NOT NULL DEFAULT -1;
ALTER TABLE plan ADD COLUMN staff_limit       INTEGER NOT NULL DEFAULT -1;
ALTER TABLE plan ADD COLUMN ai_monthly_quota  INTEGER NOT NULL DEFAULT -1;

-- 2. Seed the FREE plan. BusinessService starts every new business on a FREE
--    trial, but earlier seeds only inserted BASIC/PRO, so trials silently no-oped
--    in production. Insert FREE and give each tier real limits.
INSERT INTO plan (id, code, name, price_amount, currency, billing_interval, active,
                  product_limit, staff_limit, ai_monthly_quota,
                  created_at, updated_at, version)
VALUES (gen_random_uuid(), 'FREE', 'Free', 0.0000, 'NPR', 'MONTHLY', TRUE,
        40, 1, 20, now(), now(), 0)
ON CONFLICT (code) DO NOTHING;

-- Set limits explicitly on every tier so the values are correct whether the plan
-- was just inserted or already existed (ON CONFLICT above skips existing rows).
UPDATE plan SET product_limit = 40,   staff_limit = 1,  ai_monthly_quota = 20  WHERE code = 'FREE';
UPDATE plan SET product_limit = 500,  staff_limit = 3,  ai_monthly_quota = 500 WHERE code = 'BASIC';
UPDATE plan SET product_limit = -1,   staff_limit = -1, ai_monthly_quota = -1  WHERE code = 'PRO';

-- 3. Subscription payment ledger. One row per checkout attempt; append-only.
--    Distinct from the `payment` table, which records customer sale payments.
CREATE TABLE subscription_payment (
    id                 UUID PRIMARY KEY,
    business_id        UUID NOT NULL,
    plan_code          VARCHAR(40)  NOT NULL,
    amount             NUMERIC(19,4) NOT NULL,
    currency           VARCHAR(3)   NOT NULL,
    provider           VARCHAR(24)  NOT NULL,
    status             VARCHAR(24)  NOT NULL,
    provider_ref       VARCHAR(120),
    transaction_id     VARCHAR(120),
    purchase_order_id  VARCHAR(80)  NOT NULL,
    idempotency_key    VARCHAR(120),
    created_at         TIMESTAMP NOT NULL,
    updated_at         TIMESTAMP NOT NULL,
    version            BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_sub_payment_business ON subscription_payment (business_id, created_at DESC);
CREATE UNIQUE INDEX uq_sub_payment_business_idem ON subscription_payment (business_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
