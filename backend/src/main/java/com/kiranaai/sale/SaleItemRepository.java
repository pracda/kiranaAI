package com.kiranaai.sale;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SaleItemRepository extends JpaRepository<SaleItem, UUID> {

    List<SaleItem> findByBusinessIdAndSaleIdOrderByCreatedAtAsc(UUID businessId, UUID saleId);
}
