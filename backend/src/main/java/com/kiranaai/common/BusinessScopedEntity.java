package com.kiranaai.common;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

/**
 * Base for every tenant-owned record. Carries the owning {@code businessId};
 * repositories and services must always filter by it so no data crosses tenants.
 */
@Getter
@Setter
@MappedSuperclass
public abstract class BusinessScopedEntity extends BaseEntity {

    @Column(name = "business_id", nullable = false, updatable = false)
    private UUID businessId;
}
