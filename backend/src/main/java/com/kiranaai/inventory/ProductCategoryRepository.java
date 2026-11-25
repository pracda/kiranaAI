package com.kiranaai.inventory;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, UUID> {

    List<ProductCategory> findByBusinessIdOrderByNameAsc(UUID businessId);

    Optional<ProductCategory> findByIdAndBusinessId(UUID id, UUID businessId);
}
