package com.kiranaai.inventory;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    List<Product> findByBusinessIdOrderByNameAsc(UUID businessId);

    Optional<Product> findByIdAndBusinessId(UUID id, UUID businessId);

    boolean existsByBusinessIdAndSkuIgnoreCase(UUID businessId, String sku);

    long countByBusinessId(UUID businessId);
}
