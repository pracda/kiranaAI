package com.kiranaai.purchase;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PurchaseItemRepository extends JpaRepository<PurchaseItem, UUID> {

    List<PurchaseItem> findByBusinessIdAndPurchaseIdOrderByCreatedAtAsc(UUID businessId, UUID purchaseId);
}
