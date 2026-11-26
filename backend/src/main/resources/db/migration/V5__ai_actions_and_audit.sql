-- kiranaAI Phase 5: AI-proposed actions (owner-confirmed) and the audit trail.

CREATE TABLE ai_action (
    id              UUID         NOT NULL PRIMARY KEY,
    business_id     UUID         NOT NULL,
    type            VARCHAR(32)  NOT NULL,
    status          VARCHAR(16)  NOT NULL,
    payload_json    VARCHAR(8000) NOT NULL,
    preview_json    VARCHAR(8000) NOT NULL,
    idempotency_key VARCHAR(80)  NOT NULL,
    expires_at      TIMESTAMPTZ  NOT NULL,
    created_by      UUID         NOT NULL,
    result_type     VARCHAR(32),
    result_id       UUID,
    created_at      TIMESTAMPTZ  NOT NULL,
    updated_at      TIMESTAMPTZ  NOT NULL,
    version         BIGINT       NOT NULL DEFAULT 0,
    CONSTRAINT fk_ai_action_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_ai_action_business ON ai_action (business_id);

CREATE TABLE audit_log (
    id            UUID          NOT NULL PRIMARY KEY,
    business_id   UUID          NOT NULL,
    actor_user_id UUID          NOT NULL,
    action        VARCHAR(64)   NOT NULL,
    entity_type   VARCHAR(32),
    entity_id     UUID,
    outcome       VARCHAR(16)   NOT NULL,
    detail        VARCHAR(1000),
    created_at    TIMESTAMPTZ   NOT NULL,
    updated_at    TIMESTAMPTZ   NOT NULL,
    version       BIGINT        NOT NULL DEFAULT 0,
    CONSTRAINT fk_audit_business FOREIGN KEY (business_id) REFERENCES business (id)
);
CREATE INDEX idx_audit_business ON audit_log (business_id);
