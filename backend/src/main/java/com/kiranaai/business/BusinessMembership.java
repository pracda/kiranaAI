package com.kiranaai.business;

import com.kiranaai.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

/**
 * Join of a user to a business with a role. This is the authoritative record of
 * who may access which tenant; all tenant checks resolve through it.
 */
@Entity
@Table(name = "business_membership", uniqueConstraints = {
        @UniqueConstraint(name = "uq_membership_user_business",
                columnNames = {"user_id", "business_id"})
})
@Getter
@Setter
@NoArgsConstructor
public class BusinessMembership extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "business_id", nullable = false)
    private UUID businessId;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 32)
    private BusinessRole role;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public BusinessMembership(UUID userId, UUID businessId, BusinessRole role) {
        this.userId = userId;
        this.businessId = businessId;
        this.role = role;
        this.active = true;
    }
}
