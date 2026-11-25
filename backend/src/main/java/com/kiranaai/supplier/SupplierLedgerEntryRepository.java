package com.kiranaai.supplier;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SupplierLedgerEntryRepository extends JpaRepository<SupplierLedgerEntry, UUID> {

    List<SupplierLedgerEntry> findByBusinessIdAndSupplierIdOrderByCreatedAtDesc(UUID businessId, UUID supplierId);
}
