package com.kiranaai.purchase;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PurchaseRepository extends JpaRepository<Purchase, UUID> {

    List<Purchase> findByBusinessIdOrderByCreatedAtDesc(UUID businessId);

    Optional<Purchase> findByIdAndBusinessId(UUID id, UUID businessId);

    Optional<Purchase> findByBusinessIdAndIdempotencyKey(UUID businessId, String idempotencyKey);
}
