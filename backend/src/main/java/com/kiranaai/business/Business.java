package com.kiranaai.business;

import com.kiranaai.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

/**
 * A tenant. All business-scoped data belongs to exactly one Business and must
 * never be visible across businesses.
 */
@Entity
@Table(name = "business")
@Getter
@Setter
@NoArgsConstructor
public class Business extends BaseEntity {

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "category", length = 80)
    private String category;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency;

    @Column(name = "language", nullable = false, length = 16)
    private String language;

    @Column(name = "timezone", nullable = false, length = 64)
    private String timezone;

    /** The user who created the business (first OWNER). */
    @Column(name = "created_by", nullable = false)
    private UUID createdBy;

    public Business(String name, String category, String address,
                    String currency, String language, String timezone, UUID createdBy) {
        this.name = name;
        this.category = category;
        this.address = address;
        this.currency = currency;
        this.language = language;
        this.timezone = timezone;
        this.createdBy = createdBy;
    }
}
