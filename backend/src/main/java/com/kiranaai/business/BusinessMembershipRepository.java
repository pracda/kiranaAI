package com.kiranaai.business;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BusinessMembershipRepository extends JpaRepository<BusinessMembership, UUID> {

    List<BusinessMembership> findByUserIdAndActiveTrue(UUID userId);

    Optional<BusinessMembership> findByUserIdAndBusinessIdAndActiveTrue(UUID userId, UUID businessId);

    boolean existsByUserIdAndBusinessIdAndActiveTrue(UUID userId, UUID businessId);
}
