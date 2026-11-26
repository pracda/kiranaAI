package com.kiranaai.audit;

import com.kiranaai.common.tenant.BusinessContext;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/audit-logs")
public class AuditController {

    private final AuditService service;

    public AuditController(AuditService service) {
        this.service = service;
    }

    public record AuditResponse(
            UUID id,
            UUID actorUserId,
            String action,
            String entityType,
            UUID entityId,
            String outcome,
            String detail,
            Instant createdAt
    ) {
        static AuditResponse from(AuditLog log) {
            return new AuditResponse(log.getId(), log.getActorUserId(), log.getAction(),
                    log.getEntityType(), log.getEntityId(), log.getOutcome(), log.getDetail(),
                    log.getCreatedAt());
        }
    }

    @GetMapping
    public List<AuditResponse> list() {
        return service.list(BusinessContext.requireBusinessId()).stream().map(AuditResponse::from).toList();
    }
}
