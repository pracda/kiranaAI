package com.kiranaai.inventory;

import com.kiranaai.common.BusinessScopedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "product_category")
@Getter
@Setter
@NoArgsConstructor
public class ProductCategory extends BusinessScopedEntity {

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    public ProductCategory(UUID businessId, String name) {
        setBusinessId(businessId);
        this.name = name;
    }
}
