package com.kiranaai.sale;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface SaleItemRepository extends JpaRepository<SaleItem, UUID> {

    List<SaleItem> findByBusinessIdAndSaleIdOrderByCreatedAtAsc(UUID businessId, UUID saleId);

    List<SaleItem> findByBusinessIdAndSaleIdIn(UUID businessId, Collection<UUID> saleIds);
}
