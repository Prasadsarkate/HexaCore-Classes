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
@Table(name = "referrals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Referral {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    /** The user who is doing the referring (the referrer). */
    @JsonProperty("referrer_id")
    @Column(name = "referrer_id", nullable = false, columnDefinition = "CHAR(36)")
    private String referrerId;

    /** The unique referral code for the referrer. */
    @JsonProperty("referral_code")
    @Column(name = "referral_code", nullable = false, unique = true, length = 20)
    private String referralCode;

    /** The user who signed up using the referral (the referee). Null until someone uses the code. */
    @JsonProperty("referred_user_id")
    @Column(name = "referred_user_id", columnDefinition = "CHAR(36)")
    private String referredUserId;

    /** Status of this referral: PENDING, SUCCESSFUL, EXPIRED */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "ENUM('PENDING','SUCCESSFUL','EXPIRED') DEFAULT 'PENDING'")
    private ReferralStatus status = ReferralStatus.PENDING;

    /** Discount percentage the referrer earns (default 10). */
    @JsonProperty("discount_percent")
    @Column(name = "discount_percent", nullable = false)
    private Integer discountPercent = 10;

    /** Whether the referrer has redeemed their discount. */
    @JsonProperty("referrer_redeemed")
    @Column(name = "referrer_redeemed")
    private Boolean referrerRedeemed = false;

    /** Whether the referred user has redeemed their discount. */
    @JsonProperty("referred_redeemed")
    @Column(name = "referred_redeemed")
    private Boolean referredRedeemed = false;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @JsonProperty("updated_at")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum ReferralStatus {
        PENDING, SUCCESSFUL, EXPIRED
    }
}
