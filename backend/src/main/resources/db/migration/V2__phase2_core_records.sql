-- kiranaAI Phase 2: core business records (inventory, customers + credit ledger,
-- expenses, tasks). All tables are tenant-scoped by business_id.

CREATE TABLE product_category (
    id          UUID         NOT NULL PRIMARY KEY,
    business_id UUID         NOT NULL,
    name        VARCHAR(120) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL,
    updated_at  TIMESTAMPTZ  NOT NULL,
    version     BIGINT       NOT NULL DEFAULT 0,
    CONSTRAINT fk_category_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_category_business ON product_category (business_id);

CREATE TABLE product (
    id             UUID          NOT NULL PRIMARY KEY,
    business_id    UUID          NOT NULL,
    name           VARCHAR(200)  NOT NULL,
    unit           VARCHAR(32)   NOT NULL,
    sku            VARCHAR(80),
    category_id    UUID,
    selling_price  NUMERIC(19,4) NOT NULL DEFAULT 0,
    purchase_price NUMERIC(19,4) NOT NULL DEFAULT 0,
    stock          NUMERIC(19,3) NOT NULL DEFAULT 0,
    reorder_level  NUMERIC(19,3) NOT NULL DEFAULT 0,
    active         BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ   NOT NULL,
    updated_at     TIMESTAMPTZ   NOT NULL,
    version        BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_product_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES product_category (id)
);
CREATE INDEX idx_product_business ON product (business_id);
CREATE UNIQUE INDEX uq_product_business_sku ON product (business_id, lower(sku)) WHERE sku IS NOT NULL;

CREATE TABLE inventory_movement (
    id              UUID          NOT NULL PRIMARY KEY,
    business_id     UUID          NOT NULL,
    product_id      UUID          NOT NULL,
    type            VARCHAR(24)   NOT NULL,
    quantity_delta  NUMERIC(19,3) NOT NULL,
    resulting_stock NUMERIC(19,3) NOT NULL,
    reason          VARCHAR(300),
    created_by      UUID          NOT NULL,
    created_at      TIMESTAMPTZ   NOT NULL,
    updated_at      TIMESTAMPTZ   NOT NULL,
    version         BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_movement_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_movement_product FOREIGN KEY (product_id) REFERENCES product (id)
);
CREATE INDEX idx_movement_business ON inventory_movement (business_id);
CREATE INDEX idx_movement_product ON inventory_movement (product_id);

CREATE TABLE customer (
    id                  UUID          NOT NULL PRIMARY KEY,
    business_id         UUID          NOT NULL,
    name                VARCHAR(200)  NOT NULL,
    phone               VARCHAR(32),
    location            VARCHAR(200),
    outstanding_balance NUMERIC(19,2) NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ   NOT NULL,
    updated_at          TIMESTAMPTZ   NOT NULL,
    version             BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_customer_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_customer_business ON customer (business_id);

CREATE TABLE customer_ledger_entry (
    id            UUID          NOT NULL PRIMARY KEY,
    business_id   UUID          NOT NULL,
    customer_id   UUID          NOT NULL,
    type          VARCHAR(16)   NOT NULL,
    amount        NUMERIC(19,2) NOT NULL,
    balance_after NUMERIC(19,2) NOT NULL,
    note          VARCHAR(300),
    created_by    UUID          NOT NULL,
    created_at    TIMESTAMPTZ   NOT NULL,
    updated_at    TIMESTAMPTZ   NOT NULL,
    version       BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_ledger_business FOREIGN KEY (business_id) REFERENCES business (id),
    CONSTRAINT fk_ledger_customer FOREIGN KEY (customer_id) REFERENCES customer (id)
);
CREATE INDEX idx_ledger_business ON customer_ledger_entry (business_id);
CREATE INDEX idx_ledger_customer ON customer_ledger_entry (customer_id);

CREATE TABLE expense (
    id          UUID          NOT NULL PRIMARY KEY,
    business_id UUID          NOT NULL,
    title       VARCHAR(200)  NOT NULL,
    category    VARCHAR(80),
    amount      NUMERIC(19,2) NOT NULL,
    method      VARCHAR(24),
    incurred_on DATE          NOT NULL,
    note        VARCHAR(300),
    created_by  UUID          NOT NULL,
    created_at  TIMESTAMPTZ   NOT NULL,
    updated_at  TIMESTAMPTZ   NOT NULL,
    version     BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_expense_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_expense_business ON expense (business_id);

CREATE TABLE task (
    id          UUID         NOT NULL PRIMARY KEY,
    business_id UUID         NOT NULL,
    title       VARCHAR(300) NOT NULL,
    due_on      DATE,
    priority    VARCHAR(16)  NOT NULL,
    bucket      VARCHAR(16)  NOT NULL,
    done        BOOLEAN      NOT NULL DEFAULT FALSE,
    created_by  UUID         NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL,
    updated_at  TIMESTAMPTZ  NOT NULL,
    version     BIGINT       NOT NULL DEFAULT 0,
    CONSTRAINT fk_task_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_task_business ON task (business_id);
