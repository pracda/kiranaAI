package com.kiranaai.aiaction.dto;

import com.kiranaai.aiaction.AiAction;
import com.kiranaai.aiaction.AiActionStatus;
import com.kiranaai.aiaction.AiActionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class AiActionDtos {

    private AiActionDtos() {
    }

    /** A sale line referenced by product id or by name (the assistant speaks names). */
    public record ProposeItem(
            UUID productId,
            @Size(max = 200) String productName,
            @NotNull @DecimalMin(value = "0.001") BigDecimal quantity
    ) {
    }

    public record ProposeSaleRequest(
            UUID customerId,
            @Size(max = 200) String customerName,
            @NotEmpty @Valid List<ProposeItem> items,
            @DecimalMin(value = "0.0") BigDecimal discount,
            @NotNull String paymentMethod
    ) {
    }

    public record PreviewRow(String label, String value) {
    }

    /** What the owner sees before confirming — human-readable, backend-computed. */
    public record ActionPreview(
            String title,
            List<PreviewRow> rows,
            String note,
            BigDecimal total,
            BigDecimal creditAmount
    ) {
    }

    public record AiActionResponse(
            UUID id,
            AiActionType type,
            AiActionStatus status,
            ActionPreview preview,
            Instant expiresAt,
            String resultType,
            UUID resultId
    ) {
        public static AiActionResponse of(AiAction action, ActionPreview preview) {
            return new AiActionResponse(action.getId(), action.getType(), action.getStatus(),
                    preview, action.getExpiresAt(), action.getResultType(), action.getResultId());
        }
    }
}
