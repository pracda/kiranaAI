package com.kiranaai.aiaction;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/**
 * A business-changing action the assistant proposed, awaiting the owner's explicit
 * confirmation. Totals are computed and stored by the backend at propose time; the
 * action expires and is re-validated before it can execute, and carries the
 * idempotency key used when it finally runs.
 */
@Entity
@Table(name = "ai_action")
@Getter
@Setter
@NoArgsConstructor
public class AiAction extends BusinessScopedEntity {

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 32)
    private AiActionType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private AiActionStatus status = AiActionStatus.PROPOSED;

    /** Resolved, validated execution input (JSON). The exact action to run. */
    @Column(name = "payload_json", nullable = false, length = 8000)
    private String payloadJson;

    /** Human-readable preview shown to the owner (JSON). */
    @Column(name = "preview_json", nullable = false, length = 8000)
    private String previewJson;

    @Column(name = "idempotency_key", nullable = false, length = 80)
    private String idempotencyKey;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;

    @Column(name = "result_type", length = 32)
    private String resultType;

    @Column(name = "result_id")
    private UUID resultId;
}
