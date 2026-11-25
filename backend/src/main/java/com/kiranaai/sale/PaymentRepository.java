package com.kiranaai.sale;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    List<Payment> findByBusinessIdAndSaleId(UUID businessId, UUID saleId);
}
