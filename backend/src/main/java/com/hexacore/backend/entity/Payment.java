package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @JsonProperty("user_id")
    @Column(name = "user_id", nullable = false, columnDefinition = "CHAR(36)")
    private String userId;

    @JsonProperty("entity_type")
    @Enumerated(EnumType.STRING)
    @Column(name = "entity_type", columnDefinition = "ENUM('COURSE', 'INTERNSHIP', 'COMBO') DEFAULT 'COURSE'")
    private EntityType entityType = EntityType.COURSE;

    @JsonProperty("entity_id")
    @Column(name = "entity_id", columnDefinition = "CHAR(36)")
    private String entityId;

    @Column(nullable = false)
    private Double amount;

    @JsonProperty("payment_method")
    @Column(name = "payment_method", length = 50)
    private String paymentMethod; // UPI, QR, BANK_TRANSFER

    @JsonProperty("transaction_id")
    @Column(name = "transaction_id", length = 100)
    private String transactionId;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('PENDING', 'VERIFIED', 'REJECTED') DEFAULT 'PENDING'")
    private PaymentStatus status = PaymentStatus.PENDING;

    @JsonProperty("screenshot_url")
    @Column(name = "screenshot_url", columnDefinition = "TEXT")
    private String screenshotUrl;

    @JsonProperty("user_name")
    @Column(name = "user_name")
    private String userName;

    @JsonProperty("user_email")
    @Column(name = "user_email")
    private String userEmail;

    @JsonProperty("user_phone")
    @Column(name = "user_phone")
    private String userPhone;

    @JsonProperty("rejection_reason")
    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @JsonProperty("verified_by")
    @Column(name = "verified_by", columnDefinition = "CHAR(36)")
    private String verifiedBy;

    @JsonProperty("verified_at")
    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @JsonProperty("razorpay_order_id")
    @Column(name = "razorpay_order_id", length = 100)
    private String razorpayOrderId;

    @JsonProperty("razorpay_payment_id")
    @Column(name = "razorpay_payment_id", length = 100)
    private String razorpayPaymentId;

    @JsonProperty("razorpay_signature")
    @Column(name = "razorpay_signature", length = 200)
    private String razorpaySignature;

    @JsonProperty("discount_code")
    @Column(name = "discount_code", length = 30)
    private String discountCode;

    @JsonProperty("original_amount")
    @Column(name = "original_amount")
    private Double originalAmount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    public enum PaymentStatus {
        PENDING, VERIFIED, REJECTED
    }

    public enum EntityType {
        COURSE, INTERNSHIP, COMBO
    }
}
