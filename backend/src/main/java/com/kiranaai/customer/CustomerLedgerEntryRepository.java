package com.kiranaai.customer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CustomerLedgerEntryRepository extends JpaRepository<CustomerLedgerEntry, UUID> {

    List<CustomerLedgerEntry> findByBusinessIdAndCustomerIdOrderByCreatedAtDesc(UUID businessId, UUID customerId);
}
