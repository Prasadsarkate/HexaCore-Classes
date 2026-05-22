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
@Table(name = "payment_configs", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"entity_type", "entity_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PaymentConfig {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @JsonProperty("entity_type")
    @Enumerated(EnumType.STRING)
    @Column(name = "entity_type", nullable = false, columnDefinition = "ENUM('COURSE', 'INTERNSHIP') DEFAULT 'COURSE'")
    private Payment.EntityType entityType = Payment.EntityType.COURSE;

    @JsonProperty("entity_id")
    @Column(name = "entity_id", nullable = false, columnDefinition = "CHAR(36)")
    private String entityId;

    @JsonProperty("entity_name")
    @Column(name = "entity_name")
    private String entityName;

    @Column(nullable = false)
    private Double amount;

    @JsonProperty("upi_id")
    @Column(name = "upi_id", length = 100)
    private String upiId;

    @JsonProperty("qr_image_url")
    @Column(name = "qr_image_url", columnDefinition = "TEXT")
    private String qrImageUrl;

    @JsonProperty("bank_details")
    @Column(name = "bank_details", columnDefinition = "TEXT")
    private String bankDetails;

    @JsonProperty("payment_instructions")
    @Column(name = "payment_instructions", columnDefinition = "TEXT")
    private String paymentInstructions;

    @JsonProperty("payment_method")
    @Column(name = "payment_method", length = 20)
    private String paymentMethod = "BOTH"; // RAZORPAY, MANUAL, BOTH

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @JsonProperty("updated_at")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
