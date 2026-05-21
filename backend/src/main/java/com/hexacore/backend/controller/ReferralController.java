package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Referral;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.ReferralRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/referrals")
@RequiredArgsConstructor
public class ReferralController {

    private final ReferralRepository referralRepository;
    private final UserRepository userRepository;

    /**
     * GET /api/referrals/my-code?user_id=xxx
     * Returns the user's referral code (generates one if not exists).
     */
    @GetMapping("/my-code")
    public ResponseEntity<?> getMyReferralCode(@RequestParam("user_id") String userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
        }

        User user = userOpt.get();

        // Check if user already has a referral code (a referral entry with no referred user)
        Optional<Referral> existingCode = referralRepository.findFirstByReferrerIdAndReferredUserIdIsNull(userId);

        if (existingCode.isPresent()) {
            return ResponseEntity.ok(Map.of(
                "referral_code", existingCode.get().getReferralCode()
            ));
        }

        // Generate a new unique referral code
        String code = generateReferralCode(user);

        // Ensure uniqueness
        int attempts = 0;
        while (referralRepository.existsByReferralCode(code) && attempts < 10) {
            code = generateReferralCode(user) + attempts;
            attempts++;
        }

        Referral referral = new Referral();
        referral.setReferrerId(userId);
        referral.setReferralCode(code);
        referral.setDiscountPercent(10);
        referralRepository.save(referral);

        return ResponseEntity.ok(Map.of(
            "referral_code", code
        ));
    }

    /**
     * GET /api/referrals/stats?user_id=xxx
     * Returns detailed referral statistics for a user.
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getReferralStats(@RequestParam("user_id") String userId) {
        List<Referral> allReferrals = referralRepository.findByReferrerIdOrderByCreatedAtDesc(userId);

        // Only count referrals that have a referred user (exclude the initial code-holder entry)
        List<Referral> actualReferrals = allReferrals.stream()
            .filter(r -> r.getReferredUserId() != null)
            .toList();

        long totalReferrals = actualReferrals.size();
        long successfulReferrals = actualReferrals.stream()
            .filter(r -> r.getStatus() == Referral.ReferralStatus.SUCCESSFUL)
            .count();
        long pendingReferrals = actualReferrals.stream()
            .filter(r -> r.getStatus() == Referral.ReferralStatus.PENDING)
            .count();
        long expiredReferrals = actualReferrals.stream()
            .filter(r -> r.getStatus() == Referral.ReferralStatus.EXPIRED)
            .count();

        // Calculate total earned discount percentage
        long totalEarnings = successfulReferrals * 10; // 10% per successful referral

        // Count pending (not yet redeemed) rewards
        long pendingRewards = actualReferrals.stream()
            .filter(r -> r.getStatus() == Referral.ReferralStatus.SUCCESSFUL && !r.getReferrerRedeemed())
            .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total_referrals", totalReferrals);
        stats.put("successful_referrals", successfulReferrals);
        stats.put("pending_referrals", pendingReferrals);
        stats.put("expired_referrals", expiredReferrals);
        stats.put("total_earnings", totalEarnings);
        stats.put("pending_rewards", pendingRewards);

        return ResponseEntity.ok(stats);
    }

    /**
     * GET /api/referrals/history?user_id=xxx
     * Returns enriched referral history with referred user details.
     */
    @GetMapping("/history")
    public ResponseEntity<?> getReferralHistory(@RequestParam("user_id") String userId) {
        List<Referral> referrals = referralRepository.findByReferrerIdOrderByCreatedAtDesc(userId);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

        List<Map<String, Object>> enrichedHistory = new ArrayList<>();

        for (Referral ref : referrals) {
            // Skip the initial code-holder entry (no referred user)
            if (ref.getReferredUserId() == null) continue;

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", ref.getId());
            entry.put("referral_code", ref.getReferralCode());
            entry.put("status", ref.getStatus().name());
            entry.put("discount_percent", ref.getDiscountPercent());
            entry.put("referrer_redeemed", ref.getReferrerRedeemed());
            entry.put("referred_redeemed", ref.getReferredRedeemed());
            entry.put("created_at", ref.getCreatedAt() != null ? ref.getCreatedAt().format(fmt) : null);
            entry.put("updated_at", ref.getUpdatedAt() != null ? ref.getUpdatedAt().format(fmt) : null);

            // Enrich with referred user details
            if (ref.getReferredUserId() != null) {
                Optional<User> referredUser = userRepository.findById(ref.getReferredUserId());
                if (referredUser.isPresent()) {
                    User u = referredUser.get();
                    Map<String, Object> userInfo = new LinkedHashMap<>();
                    userInfo.put("id", u.getId());
                    userInfo.put("full_name", u.getFullName());
                    userInfo.put("email", u.getEmail());
                    userInfo.put("username", u.getUsername());
                    userInfo.put("avatar_url", u.getAvatarUrl());
                    userInfo.put("joined_at", u.getCreatedAt() != null ? u.getCreatedAt().format(fmt) : null);
                    entry.put("referred_user", userInfo);
                } else {
                    entry.put("referred_user", null);
                }
            }

            enrichedHistory.add(entry);
        }

        return ResponseEntity.ok(enrichedHistory);
    }

    /**
     * POST /api/referrals/apply
     * Apply a referral code during signup or first purchase.
     * Body: { "referral_code": "XXX", "referred_user_id": "yyy" }
     */
    @PostMapping("/apply")
    public ResponseEntity<?> applyReferralCode(@RequestBody Map<String, String> body) {
        String code = body.get("referral_code");
        String referredUserId = body.get("referred_user_id");

        if (code == null || referredUserId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "referral_code and referred_user_id are required"));
        }

        // Find the referral code
        Optional<Referral> referralOpt = referralRepository.findByReferralCode(code);
        if (referralOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid referral code"));
        }

        Referral referral = referralOpt.get();

        // Can't refer yourself
        if (referral.getReferrerId().equals(referredUserId)) {
            return ResponseEntity.badRequest().body(Map.of("error", "You cannot use your own referral code"));
        }

        // Check if this user was already referred
        Optional<Referral> alreadyReferred = referralRepository.findByReferredUserId(referredUserId);
        if (alreadyReferred.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "This user has already used a referral code"));
        }

        // Create a new referral entry for this specific referred user
        Referral newReferral = new Referral();
        newReferral.setReferrerId(referral.getReferrerId());
        newReferral.setReferralCode(code);
        newReferral.setReferredUserId(referredUserId);
        newReferral.setStatus(Referral.ReferralStatus.SUCCESSFUL);
        newReferral.setDiscountPercent(10);
        referralRepository.save(newReferral);

        return ResponseEntity.ok(Map.of(
            "message", "Referral code applied successfully! Both you and the referrer get 10% off.",
            "discount_percent", 10
        ));
    }

    /**
     * POST /api/referrals/validate
     * Validate if a referral code is valid (used during signup form).
     * Body: { "referral_code": "XXX" }
     */
    @PostMapping("/validate")
    public ResponseEntity<?> validateReferralCode(@RequestBody Map<String, String> body) {
        String code = body.get("referral_code");
        if (code == null || code.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("valid", false, "error", "Code is required"));
        }

        boolean exists = referralRepository.existsByReferralCode(code);
        if (exists) {
            return ResponseEntity.ok(Map.of("valid", true, "discount_percent", 10));
        } else {
            return ResponseEntity.ok(Map.of("valid", false, "error", "Invalid referral code"));
        }
    }

    // ─── Helper ────────────────────────────────────────────────────
    private String generateReferralCode(User user) {
        String namePart = "HEXA";
        if (user.getFullName() != null && !user.getFullName().isEmpty()) {
            namePart = user.getFullName().replaceAll("\\s+", "").toUpperCase();
            if (namePart.length() > 4) namePart = namePart.substring(0, 4);
        }
        String idPart = user.getId().replaceAll("-", "").substring(0, 6).toUpperCase();
        return namePart + idPart;
    }
}
