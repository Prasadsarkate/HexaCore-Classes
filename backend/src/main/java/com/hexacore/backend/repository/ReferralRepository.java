package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Referral;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralRepository extends JpaRepository<Referral, String> {

    /** Find the referral code record for a given referrer. */
    Optional<Referral> findByReferralCode(String referralCode);

    /** Check if a referral code already exists. */
    boolean existsByReferralCode(String referralCode);

    /** Get all referrals made by a specific user (referrer). */
    List<Referral> findByReferrerIdOrderByCreatedAtDesc(String referrerId);

    /** Count total referrals by a user. */
    long countByReferrerId(String referrerId);

    /** Count successful referrals by a user. */
    long countByReferrerIdAndStatus(String referrerId, Referral.ReferralStatus status);

    /** Find referral by referred user ID. */
    Optional<Referral> findByReferredUserId(String referredUserId);

    /** Check if a referrer already has a code generated. */
    Optional<Referral> findFirstByReferrerIdAndReferredUserIdIsNull(String referrerId);
}
