-- kiranaAI Phase 1: identity, business, tenant membership, subscription scaffolding.
-- PostgreSQL. UUID keys, exact decimals for money, UTC timestamptz columns.

CREATE TABLE app_user (
    id            UUID         NOT NULL PRIMARY KEY,
    email         VARCHAR(320) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    full_name     VARCHAR(200) NOT NULL,
    phone         VARCHAR(32),
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL,
    updated_at    TIMESTAMPTZ  NOT NULL,
    version       BIGINT       NOT NULL DEFAULT 0,
    CONSTRAINT uq_app_user_email UNIQUE (email)
);

CREATE TABLE business (
    id         UUID         NOT NULL PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    category   VARCHAR(80),
    address    VARCHAR(500),
    currency   VARCHAR(3)   NOT NULL,
    language   VARCHAR(16)  NOT NULL,
    timezone   VARCHAR(64)  NOT NULL,
    created_by UUID         NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL,
    updated_at TIMESTAMPTZ  NOT NULL,
    version    BIGINT       NOT NULL DEFAULT 0,
    CONSTRAINT fk_business_created_by FOREIGN KEY (created_by) REFERENCES app_user (id)
);

CREATE TABLE business_membership (
    id          UUID        NOT NULL PRIMARY KEY,
    user_id     UUID        NOT NULL,
    business_id UUID        NOT NULL,
    role        VARCHAR(32) NOT NULL,
    active      BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL,
    version     BIGINT      NOT NULL DEFAULT 0,
    CONSTRAINT uq_membership_user_business UNIQUE (user_id, business_id),
    CONSTRAINT fk_membership_user FOREIGN KEY (user_id) REFERENCES app_user (id),
    CONSTRAINT fk_membership_business FOREIGN KEY (business_id) REFERENCES business (id)
);

CREATE INDEX idx_membership_user ON business_membership (user_id);
CREATE INDEX idx_membership_business ON business_membership (business_id);

CREATE TABLE plan (
    id               UUID          NOT NULL PRIMARY KEY,
    code             VARCHAR(40)   NOT NULL,
    name             VARCHAR(120)  NOT NULL,
    price_amount     NUMERIC(19,4) NOT NULL,
    currency         VARCHAR(3)    NOT NULL,
    billing_interval VARCHAR(16)   NOT NULL,
    active           BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ   NOT NULL,
    updated_at       TIMESTAMPTZ   NOT NULL,
    version          BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT uq_plan_code UNIQUE (code)
);

CREATE TABLE subscription (
    id                   UUID        NOT NULL PRIMARY KEY,
    business_id          UUID        NOT NULL,
    plan_id              UUID        NOT NULL,
    status               VARCHAR(24) NOT NULL,
    current_period_start TIMESTAMPTZ,
    current_period_end   TIMESTAMPTZ,
    created_at           TIMESTAMPTZ NOT NULL,
    updated_at           TIMESTAMPTZ NOT NULL,
    version              BIGINT      NOT NULL DEFAULT 0,
    CONSTRAINT fk_subscription_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_subscription_plan FOREIGN KEY (plan_id) REFERENCES plan (id)
);

CREATE INDEX idx_subscription_business ON subscription (business_id);

-- Seed a default free plan so new businesses can start a trial subscription.
INSERT INTO plan (id, code, name, price_amount, currency, billing_interval, active,
                  created_at, updated_at, version)
VALUES (gen_random_uuid(), 'FREE', 'Free (Pilot)', 0.0000, 'NPR', 'MONTHLY', TRUE,
        now(), now(), 0);
