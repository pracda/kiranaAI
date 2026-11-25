-- kiranaAI Phase 2: suppliers (with payable ledger) and purchases. A purchase is
-- written atomically with its items, stock increases and the supplier ledger.

CREATE TABLE supplier (
    id          UUID          NOT NULL PRIMARY KEY,
    business_id UUID          NOT NULL,
    name        VARCHAR(200)  NOT NULL,
    phone       VARCHAR(32),
    balance     NUMERIC(19,2) NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ   NOT NULL,
    updated_at  TIMESTAMPTZ   NOT NULL,
    version     BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_supplier_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_supplier_business ON supplier (business_id);

CREATE TABLE supplier_ledger_entry (
    id            UUID          NOT NULL PRIMARY KEY,
    business_id   UUID          NOT NULL,
    supplier_id   UUID          NOT NULL,
    type          VARCHAR(16)   NOT NULL,
    amount        NUMERIC(19,2) NOT NULL,
    balance_after NUMERIC(19,2) NOT NULL,
    note          VARCHAR(300),
    created_by    UUID          NOT NULL,
    created_at    TIMESTAMPTZ   NOT NULL,
    updated_at    TIMESTAMPTZ   NOT NULL,
    version       BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_sledger_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_sledger_supplier FOREIGN KEY (supplier_id) REFERENCES supplier (id)
);
CREATE INDEX idx_sledger_business ON supplier_ledger_entry (business_id);
CREATE INDEX idx_sledger_supplier ON supplier_ledger_entry (supplier_id);

CREATE TABLE purchase (
    id              UUID          NOT NULL PRIMARY KEY,
    business_id     UUID          NOT NULL,
    supplier_id     UUID,
    supplier_name   VARCHAR(200),
    total           NUMERIC(19,2) NOT NULL,
    amount_paid     NUMERIC(19,2) NOT NULL DEFAULT 0,
    due_amount      NUMERIC(19,2) NOT NULL DEFAULT 0,
    status          VARCHAR(16)   NOT NULL,
    idempotency_key VARCHAR(80)   NOT NULL,
    created_by      UUID          NOT NULL,
    created_at      TIMESTAMPTZ   NOT NULL,
    updated_at      TIMESTAMPTZ   NOT NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT uq_purchase_business_idempotency UNIQUE (business_id, idempotency_key),
    CONSTRAINT fk_purchase_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_purchase_supplier FOREIGN KEY (supplier_id) REFERENCES supplier (id)
);
CREATE INDEX idx_purchase_business ON purchase (business_id);
CREATE INDEX idx_purchase_supplier ON purchase (supplier_id);

CREATE TABLE purchase_item (
    id           UUID          NOT NULL PRIMARY KEY,
    business_id  UUID          NOT NULL,
    purchase_id  UUID          NOT NULL,
    product_id   UUID          NOT NULL,
    product_name VARCHAR(200)  NOT NULL,
    unit         VARCHAR(32),
    quantity     NUMERIC(19,3) NOT NULL,
    unit_cost    NUMERIC(19,4) NOT NULL,
    line_total   NUMERIC(19,2) NOT NULL,
    created_at   TIMESTAMPTZ   NOT NULL,
    updated_at   TIMESTAMPTZ   NOT NULL,
    version      BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_purchase_item_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_purchase_item_purchase FOREIGN KEY (purchase_id) REFERENCES purchase (id),
    CONSTRAINT fk_purchase_item_product FOREIGN KEY (product_id) REFERENCES product (id)
);
CREATE INDEX idx_purchase_item_business ON purchase_item (business_id);
CREATE INDEX idx_purchase_item_purchase ON purchase_item (purchase_id);
