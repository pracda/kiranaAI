package com.kiranaai.billing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SubscriptionPaymentRepository extends JpaRepository<SubscriptionPayment, UUID> {

    Optional<SubscriptionPayment> findByIdAndBusinessId(UUID id, UUID businessId);

    Optional<SubscriptionPayment> findByBusinessIdAndIdempotencyKey(UUID businessId, String idempotencyKey);

    List<SubscriptionPayment> findByBusinessIdOrderByCreatedAtDesc(UUID businessId);
}
