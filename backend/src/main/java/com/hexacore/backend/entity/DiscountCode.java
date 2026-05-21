package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "discount_codes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DiscountCode {

    public enum DiscountType {
        PERCENTAGE, FIXED
    }

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    /** The unique promo code string, e.g. "HEXA20", "SUMMER50". */
    @Column(nullable = false, unique = true, length = 30)
    private String code;

    /** PERCENTAGE = 10 means 10% off. FIXED = 100 means ₹100 off. */
    @JsonProperty("discount_type")
    @Enumerated(EnumType.STRING)
    @Column(name = "discount_type", nullable = false, columnDefinition = "ENUM('PERCENTAGE','FIXED') DEFAULT 'PERCENTAGE'")
    private DiscountType discountType = DiscountType.PERCENTAGE;

    /** The discount value — percentage or fixed rupee amount. */
    @JsonProperty("discount_value")
    @Column(name = "discount_value", nullable = false)
    private Double discountValue;

    /** Max times this code can be used globally. 0 = unlimited. */
    @JsonProperty("max_uses")
    @Column(name = "max_uses")
    private Integer maxUses = 0;

    /** How many times this code has been used so far. */
    @JsonProperty("current_uses")
    @Column(name = "current_uses")
    private Integer currentUses = 0;

    /** Minimum cart/course price to apply this code. 0 = no minimum. */
    @JsonProperty("min_purchase_amount")
    @Column(name = "min_purchase_amount")
    private Double minPurchaseAmount = 0.0;

    /** Start of validity window (null = immediately active). */
    @JsonProperty("valid_from")
    @Column(name = "valid_from")
    private LocalDateTime validFrom;

    /** End of validity window (null = no expiry). */
    @JsonProperty("valid_until")
    @Column(name = "valid_until")
    private LocalDateTime validUntil;

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    /** If set, this code only applies to a specific course. Null = all courses. */
    @JsonProperty("applicable_course_id")
    @Column(name = "applicable_course_id", columnDefinition = "CHAR(36)")
    private String applicableCourseId;

    /** Admin who created this code. */
    @JsonProperty("created_by")
    @Column(name = "created_by", columnDefinition = "CHAR(36)")
    private String createdBy;

    /** Friendly description, e.g. "Summer Sale 2026". */
    @Column(columnDefinition = "TEXT")
    private String description;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @JsonProperty("updated_at")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
