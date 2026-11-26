package com.kiranaai.audit;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuditService {

    private final AuditLogRepository repository;

    public AuditService(AuditLogRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void record(UUID businessId, UUID actorUserId, String action, String entityType,
                       UUID entityId, String outcome, String detail) {
        AuditLog log = new AuditLog();
        log.setBusinessId(businessId);
        log.setActorUserId(actorUserId);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setOutcome(outcome);
        log.setDetail(detail != null && detail.length() > 1000 ? detail.substring(0, 1000) : detail);
        repository.save(log);
    }

    @Transactional(readOnly = true)
    public java.util.List<AuditLog> list(UUID businessId) {
        return repository.findByBusinessIdOrderByCreatedAtDesc(businessId);
    }
}
