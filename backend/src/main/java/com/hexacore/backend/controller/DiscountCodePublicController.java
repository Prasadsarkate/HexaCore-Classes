package com.hexacore.backend.controller;

import com.hexacore.backend.entity.DiscountCode;
import com.hexacore.backend.repository.DiscountCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Public endpoint for students to validate discount codes during checkout.
 */
@RestController
@RequestMapping("/api/public/discount-codes")
@RequiredArgsConstructor
public class DiscountCodePublicController {

    private final DiscountCodeRepository discountCodeRepository;

    /** POST /api/public/discount-codes/validate — Validate a discount code. */
    @PostMapping("/validate")
    public ResponseEntity<?> validateCode(@RequestBody Map<String, String> body) {
        String code = body.get("code");
        String courseId = body.get("course_id"); // optional
        String amountStr = body.get("amount");   // optional

        if (code == null || code.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("valid", false, "error", "Code is required"));
        }

        Optional<DiscountCode> opt = discountCodeRepository.findByCode(code.toUpperCase().trim());
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "Invalid discount code"));
        }

        DiscountCode dc = opt.get();

        // Check active
        if (!dc.getIsActive()) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "This code is no longer active"));
        }

        // Check expiry
        LocalDateTime now = LocalDateTime.now();
        if (dc.getValidFrom() != null && now.isBefore(dc.getValidFrom())) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "This code is not yet active"));
        }
        if (dc.getValidUntil() != null && now.isAfter(dc.getValidUntil())) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "This code has expired"));
        }

        // Check max uses
        if (dc.getMaxUses() > 0 && dc.getCurrentUses() >= dc.getMaxUses()) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "This code has reached its usage limit"));
        }

        // Check course-specific
        if (dc.getApplicableCourseId() != null && courseId != null
                && !dc.getApplicableCourseId().equals(courseId)) {
            return ResponseEntity.ok(Map.of("valid", false, "error", "This code is not valid for this course"));
        }

        // Check minimum amount
        double amount = 0;
        if (amountStr != null) {
            try { amount = Double.parseDouble(amountStr); } catch (Exception ignored) {}
        }
        if (dc.getMinPurchaseAmount() > 0 && amount > 0 && amount < dc.getMinPurchaseAmount()) {
            return ResponseEntity.ok(Map.of("valid", false,
                    "error", "Minimum purchase amount is ₹" + dc.getMinPurchaseAmount().intValue()));
        }

        // Calculate discount
        double discountAmount = 0;
        if (amount > 0) {
            if (dc.getDiscountType() == DiscountCode.DiscountType.PERCENTAGE) {
                discountAmount = amount * dc.getDiscountValue() / 100.0;
            } else {
                discountAmount = Math.min(dc.getDiscountValue(), amount);
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);
        result.put("discount_type", dc.getDiscountType().name());
        result.put("discount_value", dc.getDiscountValue());
        result.put("discount_amount", discountAmount);
        result.put("final_amount", Math.max(0, amount - discountAmount));
        result.put("description", dc.getDescription());

        return ResponseEntity.ok(result);
    }
}
