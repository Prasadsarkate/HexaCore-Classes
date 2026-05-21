package com.hexacore.backend.controller;

import com.hexacore.backend.entity.DiscountCode;
import com.hexacore.backend.repository.DiscountCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin/discount-codes")
@RequiredArgsConstructor
public class DiscountCodeController {

    private final DiscountCodeRepository discountCodeRepository;

    /** GET /api/admin/discount-codes — List all discount codes (admin only). */
    @GetMapping
    public ResponseEntity<List<DiscountCode>> getAllCodes() {
        return ResponseEntity.ok(discountCodeRepository.findAllByOrderByCreatedAtDesc());
    }

    /** POST /api/admin/discount-codes — Create a new discount code. */
    @PostMapping
    public ResponseEntity<?> createCode(@RequestBody DiscountCode code) {
        if (code.getCode() == null || code.getCode().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Code is required"));
        }
        // Normalize to uppercase
        code.setCode(code.getCode().toUpperCase().replaceAll("\\s+", ""));

        if (discountCodeRepository.existsByCode(code.getCode())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Code '" + code.getCode() + "' already exists"));
        }
        if (code.getDiscountValue() == null || code.getDiscountValue() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Discount value must be greater than 0"));
        }
        if (code.getDiscountType() == DiscountCode.DiscountType.PERCENTAGE && code.getDiscountValue() > 100) {
            return ResponseEntity.badRequest().body(Map.of("error", "Percentage discount cannot exceed 100%"));
        }

        code.setCurrentUses(0);
        DiscountCode saved = discountCodeRepository.save(code);
        return ResponseEntity.ok(saved);
    }

    /** PUT /api/admin/discount-codes/{id} — Update an existing code. */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateCode(@PathVariable String id, @RequestBody DiscountCode updates) {
        Optional<DiscountCode> opt = discountCodeRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        DiscountCode existing = opt.get();

        if (updates.getCode() != null) existing.setCode(updates.getCode().toUpperCase().replaceAll("\\s+", ""));
        if (updates.getDiscountType() != null) existing.setDiscountType(updates.getDiscountType());
        if (updates.getDiscountValue() != null) existing.setDiscountValue(updates.getDiscountValue());
        if (updates.getMaxUses() != null) existing.setMaxUses(updates.getMaxUses());
        if (updates.getMinPurchaseAmount() != null) existing.setMinPurchaseAmount(updates.getMinPurchaseAmount());
        if (updates.getValidFrom() != null) existing.setValidFrom(updates.getValidFrom());
        if (updates.getValidUntil() != null) existing.setValidUntil(updates.getValidUntil());
        if (updates.getIsActive() != null) existing.setIsActive(updates.getIsActive());
        if (updates.getApplicableCourseId() != null) existing.setApplicableCourseId(updates.getApplicableCourseId());
        if (updates.getDescription() != null) existing.setDescription(updates.getDescription());

        return ResponseEntity.ok(discountCodeRepository.save(existing));
    }

    /** DELETE /api/admin/discount-codes/{id} — Delete a discount code. */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCode(@PathVariable String id) {
        if (!discountCodeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        discountCodeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Discount code deleted"));
    }

    /** POST /api/admin/discount-codes/{id}/toggle — Toggle active status. */
    @PostMapping("/{id}/toggle")
    public ResponseEntity<?> toggleCode(@PathVariable String id) {
        Optional<DiscountCode> opt = discountCodeRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        DiscountCode code = opt.get();
        code.setIsActive(!code.getIsActive());
        return ResponseEntity.ok(discountCodeRepository.save(code));
    }
}
