package com.kiranaai.sale;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SaleRepository extends JpaRepository<Sale, UUID> {

    List<Sale> findByBusinessIdOrderByCreatedAtDesc(UUID businessId);

    Optional<Sale> findByIdAndBusinessId(UUID id, UUID businessId);

    Optional<Sale> findByBusinessIdAndIdempotencyKey(UUID businessId, String idempotencyKey);

    List<Sale> findByBusinessIdAndCreatedAtBetween(UUID businessId, Instant from, Instant to);
}
