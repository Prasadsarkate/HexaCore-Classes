package com.hexacore.backend.controller;

import com.hexacore.backend.entity.DiscountCode;
import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.DiscountCodeRepository;
import com.hexacore.backend.repository.PaymentRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/payments/razorpay")
@RequiredArgsConstructor
public class RazorpayController {

    private final RazorpayService razorpayService;
    private final DiscountCodeRepository discountCodeRepository;
    private final PaymentRepository paymentRepository;
    private final PlaylistRepository playlistRepository;
    private final UserRepository userRepository;

    /** GET /api/payments/razorpay/status — Check if Razorpay is configured. */
    @GetMapping("/status")
    public ResponseEntity<?> getStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("configured", razorpayService.isConfigured());
        status.put("key_id", razorpayService.isConfigured() ? razorpayService.getKeyId() : null);
        return ResponseEntity.ok(status);
    }

    /**
     * POST /api/payments/razorpay/create-order
     * Creates a Razorpay order for course purchase.
     * Body: { user_id, user_name, user_email, entity_id, entity_name, amount, discount_code? }
     */
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, String> body) {
        try {
            String userId = body.get("user_id");
            String userName = body.get("user_name");
            String userEmail = body.get("user_email");
            String entityId = body.get("entity_id");
            String entityName = body.get("entity_name");
            String amountStr = body.get("amount");
            String discountCode = body.get("discount_code");

            if (userId == null || entityId == null || amountStr == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "user_id, entity_id, and amount are required"));
            }

            String entityTypeStr = body.get("entity_type");
            Payment.EntityType entityType = Payment.EntityType.COURSE;
            if (entityTypeStr != null) {
                try {
                    entityType = Payment.EntityType.valueOf(entityTypeStr.toUpperCase());
                } catch (IllegalArgumentException e) {
                    // ignore, defaults to COURSE
                }
            }

            double amount = Double.parseDouble(amountStr);
            Map<String, Object> order = razorpayService.createOrder(
                    userId, userName, userEmail, entityId, entityName, amount, discountCode, entityType);

            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * POST /api/payments/razorpay/verify
     * Verifies payment after Razorpay checkout completes.
     * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
     */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> body) {
        try {
            String orderId = body.get("razorpay_order_id");
            String paymentId = body.get("razorpay_payment_id");
            String signature = body.get("razorpay_signature");

            if (orderId == null || paymentId == null || signature == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "All Razorpay fields required"));
            }

            Payment payment = razorpayService.verifyPayment(orderId, paymentId, signature);

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("success", true);
            response.put("message", "Payment verified successfully!");
            response.put("payment_id", payment.getId());
            response.put("entity_id", payment.getEntityId());
            response.put("amount", payment.getAmount());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", e.getMessage()));
        }
    }

    // ═══════════════════════════════════════════════════════════════
    //  FREE ENROLLMENT (100% Coupon) — Any authenticated user
    // ═══════════════════════════════════════════════════════════════

    /**
     * POST /api/payments/razorpay/free-enroll
     * When a 100% discount code is applied, enroll the user for free
     * without going through Razorpay checkout.
     */
    @PostMapping("/free-enroll")
    public ResponseEntity<?> freeEnroll(@RequestBody Map<String, String> body) {
        String userId = body.get("user_id");
        String entityId = body.get("entity_id");
        String entityTypeStr = body.get("entity_type");
        String discountCodeStr = body.get("discount_code");

        if (userId == null || entityId == null || discountCodeStr == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "user_id, entity_id, and discount_code are required"));
        }

        // Validate the discount code
        Optional<DiscountCode> codeOpt = discountCodeRepository.findByCode(discountCodeStr.toUpperCase().trim());
        if (codeOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid discount code"));
        }

        DiscountCode code = codeOpt.get();

        // Check if code is active
        if (!Boolean.TRUE.equals(code.getIsActive())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Discount code is inactive"));
        }

        // Check if it's 100% off
        boolean isFree = code.getDiscountType() == DiscountCode.DiscountType.PERCENTAGE
                && code.getDiscountValue() != null
                && code.getDiscountValue() >= 100;

        if (!isFree) {
            return ResponseEntity.badRequest().body(Map.of("error", "This code is not a 100% free code. Use normal payment flow."));
        }

        // Check max uses
        if (code.getMaxUses() != null && code.getMaxUses() > 0
                && code.getCurrentUses() != null && code.getCurrentUses() >= code.getMaxUses()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Discount code has reached maximum usage limit"));
        }

        // Check validity dates
        LocalDateTime now = LocalDateTime.now();
        if (code.getValidFrom() != null && now.isBefore(code.getValidFrom())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Discount code is not yet active"));
        }
        if (code.getValidUntil() != null && now.isAfter(code.getValidUntil())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Discount code has expired"));
        }

        // Check course-specific restriction
        if (code.getApplicableCourseId() != null && !code.getApplicableCourseId().equals(entityId)) {
            return ResponseEntity.badRequest().body(Map.of("error", "This discount code is not valid for this course"));
        }

        // Determine entity type
        Payment.EntityType entityType = Payment.EntityType.COURSE;
        if (entityTypeStr != null) {
            try {
                entityType = Payment.EntityType.valueOf(entityTypeStr.toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }

        // Get user info
        User user = userRepository.findById(userId).orElse(null);

        // Get original price
        double originalAmount = 0;
        if (entityType == Payment.EntityType.COURSE) {
            Playlist playlist = playlistRepository.findById(entityId).orElse(null);
            if (playlist != null) {
                originalAmount = playlist.getPrice() != null ? playlist.getPrice() : 0;
            }
        }

        // Create a verified payment record (amount = 0)
        Payment payment = new Payment();
        payment.setUserId(userId);
        payment.setEntityType(entityType);
        payment.setEntityId(entityId);
        payment.setAmount(0.0);
        payment.setOriginalAmount(originalAmount);
        payment.setDiscountCode(discountCodeStr);
        payment.setStatus(Payment.PaymentStatus.VERIFIED);
        payment.setPaymentMethod("FREE_COUPON");
        payment.setTransactionId("FREE-" + System.currentTimeMillis());
        payment.setUserName(user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : null);
        payment.setUserEmail(user != null ? user.getEmail() : null);
        payment.setVerifiedAt(LocalDateTime.now());

        paymentRepository.save(payment);

        // Increment coupon usage
        code.setCurrentUses((code.getCurrentUses() != null ? code.getCurrentUses() : 0) + 1);
        discountCodeRepository.save(code);

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Course enrolled for free with coupon: " + discountCodeStr,
            "payment_id", payment.getId(),
            "amount", 0
        ));
    }
}


import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
