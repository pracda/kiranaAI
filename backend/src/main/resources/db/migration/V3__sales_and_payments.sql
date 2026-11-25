-- kiranaAI Phase 2: sales, sale items and payments. A sale is written atomically
-- together with its items, stock movements and (for credit) customer ledger entry.

CREATE TABLE sale (
    id              UUID          NOT NULL PRIMARY KEY,
    business_id     UUID          NOT NULL,
    customer_id     UUID,
    customer_name   VARCHAR(200),
    subtotal        NUMERIC(19,2) NOT NULL,
    discount        NUMERIC(19,2) NOT NULL DEFAULT 0,
    total           NUMERIC(19,2) NOT NULL,
    payment_method  VARCHAR(16)   NOT NULL,
    amount_paid     NUMERIC(19,2) NOT NULL DEFAULT 0,
    credit_amount   NUMERIC(19,2) NOT NULL DEFAULT 0,
    status          VARCHAR(16)   NOT NULL,
    idempotency_key VARCHAR(80)   NOT NULL,
    created_by      UUID          NOT NULL,
    created_at      TIMESTAMPTZ   NOT NULL,
    updated_at      TIMESTAMPTZ   NOT NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT uq_sale_business_idempotency UNIQUE (business_id, idempotency_key),
    CONSTRAINT fk_sale_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_sale_customer FOREIGN KEY (customer_id) REFERENCES customer (id)
);
CREATE INDEX idx_sale_business ON sale (business_id);
CREATE INDEX idx_sale_customer ON sale (customer_id);

CREATE TABLE sale_item (
    id           UUID          NOT NULL PRIMARY KEY,
    business_id  UUID          NOT NULL,
    sale_id      UUID          NOT NULL,
    product_id   UUID          NOT NULL,
    product_name VARCHAR(200)  NOT NULL,
    unit         VARCHAR(32),
    quantity     NUMERIC(19,3) NOT NULL,
    unit_price   NUMERIC(19,4) NOT NULL,
    line_total   NUMERIC(19,2) NOT NULL,
    created_at   TIMESTAMPTZ   NOT NULL,
    updated_at   TIMESTAMPTZ   NOT NULL,
    version      BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_sale_item_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_sale_item_sale FOREIGN KEY (sale_id) REFERENCES sale (id),
    CONSTRAINT fk_sale_item_product FOREIGN KEY (product_id) REFERENCES product (id)
);
CREATE INDEX idx_sale_item_business ON sale_item (business_id);
CREATE INDEX idx_sale_item_sale ON sale_item (sale_id);

CREATE TABLE payment (
    id          UUID          NOT NULL PRIMARY KEY,
    business_id UUID          NOT NULL,
    sale_id     UUID          NOT NULL,
    method      VARCHAR(16)   NOT NULL,
    amount      NUMERIC(19,2) NOT NULL,
    created_by  UUID          NOT NULL,
    created_at  TIMESTAMPTZ   NOT NULL,
    updated_at  TIMESTAMPTZ   NOT NULL,
    version     BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_payment_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_payment_sale FOREIGN KEY (sale_id) REFERENCES sale (id)
);
CREATE INDEX idx_payment_business ON payment (business_id);
CREATE INDEX idx_payment_sale ON payment (sale_id);
