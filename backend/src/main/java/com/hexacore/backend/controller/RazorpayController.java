package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.service.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/payments/razorpay")
@RequiredArgsConstructor
public class RazorpayController {

    private final RazorpayService razorpayService;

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
}
