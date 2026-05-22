package com.hexacore.backend.controller;

import com.hexacore.backend.entity.*;
import com.hexacore.backend.repository.*;
import com.hexacore.backend.service.InternshipService;
import com.hexacore.backend.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Super Admin Controller
 * 
 * Exclusive endpoints for the Super Admin role.
 * Handles: User management, role assignment, platform analytics,
 * certificate generation, course locking, payment management,
 * and admin course access control.
 */
@RestController
@RequestMapping("/api/super-admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SuperAdminController {

    private final UserRepository userRepository;
    private final CertificateRepository certificateRepository;
    private final VideoRepository videoRepository;
    private final PlaylistRepository playlistRepository;
    private final PlaylistService playlistService;
    private final PaymentRepository paymentRepository;
    private final DiscountCodeRepository discountCodeRepository;
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipService internshipService;

    // ─── User Management (Super Admin exclusive) ────────────────────

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> assignRole(@PathVariable String id, @RequestBody Map<String, String> body) {
        String newRole = body.get("role");
        if (newRole == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Role is required"));
        }

        try {
            User.Role role = User.Role.valueOf(newRole.toLowerCase());
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setRole(role);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Role updated to " + role.name()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid role: " + newRole));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    // ─── Platform Analytics ────────────────────

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getPlatformAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("total_users", userRepository.count());
        analytics.put("total_students", userRepository.findByRole(User.Role.user).size());
        analytics.put("total_admins", userRepository.findByRole(User.Role.admin).size());
        analytics.put("total_videos", videoRepository.count());
        analytics.put("total_playlists", playlistRepository.count());
        analytics.put("total_certificates", certificateRepository.count());
        return ResponseEntity.ok(analytics);
    }

    // ─── Certificate Generation (Internship/Project) ────────────────

    @PostMapping("/certificates/generate")
    public ResponseEntity<?> generateCertificate(@RequestBody Map<String, Object> body) {
        String userId = (String) body.get("user_id");
        String type = (String) body.get("type"); // INTERNSHIP or PROJECT
        String title = (String) body.get("title");
        Double score = body.get("score") != null ? ((Number) body.get("score")).doubleValue() : 100.0;

        if (userId == null || type == null || title == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "user_id, type, and title are required"));
        }

        User user = userRepository.findById(userId)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        Certificate cert = new Certificate();
        cert.setUserId(userId);
        cert.setTitle(title);
        cert.setScore(score);
        cert.setCertificateType(Certificate.CertificateType.valueOf(type.toUpperCase()));
        cert.setCertificateNo("HC-" + type.charAt(0) + "-" + System.currentTimeMillis());

        certificateRepository.save(cert);

        Map<String, Object> response = new HashMap<>();
        response.put("certificate_id", cert.getId());
        response.put("certificate_no", cert.getCertificateNo());
        response.put("type", cert.getCertificateType());
        response.put("user", Map.of(
            "id", user.getId(),
            "name", user.getFullName() != null ? user.getFullName() : user.getUsername(),
            "email", user.getEmail()
        ));
        response.put("message", title + " certificate generated successfully");

        return ResponseEntity.ok(response);
    }

    // ─── Admin/Instructor Management ────────────────────

    @GetMapping("/instructors")
    public ResponseEntity<List<User>> getInstructors() {
        List<User> admins = userRepository.findByRole(User.Role.admin);
        return ResponseEntity.ok(admins);
    }

    /**
     * Certificate eligibility for course-completion certificates is Super Admin only.
     * Can only be enabled for paid playlists.
     */
    @PostMapping("/playlists/{id}/toggle-certificate")
    public ResponseEntity<?> togglePlaylistCertificate(@PathVariable("id") String id) {
        return playlistService.getPlaylistById(id).map(playlist -> {
            boolean nextOn = !playlist.isHasCertificate();
            Playlist.CourseType ct = playlist.getCourseType() != null ? playlist.getCourseType() : Playlist.CourseType.free;
            if (nextOn && ct != Playlist.CourseType.paid) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Certificates can only be enabled for paid courses."));
            }
            playlist.setHasCertificate(nextOn);
            return ResponseEntity.ok(playlistService.updatePlaylist(playlist.getId(), playlist));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ═══════════════════════════════════════════════════════════════
    //  COURSE LOCKING SYSTEM
    // ═══════════════════════════════════════════════════════════════

    /** GET all courses (from all admins) — Super Admin sees everything. */
    @GetMapping("/courses")
    public ResponseEntity<List<Map<String, Object>>> getAllCourses() {
        List<Playlist> all = playlistRepository.findAll();
        List<Map<String, Object>> result = all.stream().map(p -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", p.getId());
            map.put("title", p.getTitle());
            map.put("description", p.getDescription());
            map.put("thumbnail_url", p.getThumbnailUrl());
            map.put("price", p.getPrice());
            map.put("course_type", p.getCourseType());
            map.put("is_active", p.getIsActive());
            map.put("is_locked", p.getIsLocked() != null ? p.getIsLocked() : false);
            map.put("locked_by", p.getLockedBy());
            map.put("locked_at", p.getLockedAt());
            map.put("video_count", p.getVideoCount());
            map.put("enrolled_count", p.getEnrolledCount());
            map.put("owner_user_id", p.getOwnerUserId());

            // Resolve owner name
            if (p.getOwnerUserId() != null) {
                userRepository.findById(p.getOwnerUserId()).ifPresent(owner -> {
                    map.put("owner_name", owner.getFullName() != null ? owner.getFullName() : owner.getUsername());
                    map.put("owner_email", owner.getEmail());
                });
            } else {
                map.put("owner_name", "Platform (No Owner)");
            }
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    /** Lock a course — prevents any admin from editing/deleting it. */
    @PutMapping("/courses/{id}/lock")
    public ResponseEntity<?> lockCourse(@PathVariable String id, @RequestBody Map<String, String> body) {
        return playlistService.getPlaylistById(id).map(playlist -> {
            String superAdminId = body.get("locked_by");
            playlist.setIsLocked(true);
            playlist.setLockedBy(superAdminId);
            playlist.setLockedAt(LocalDateTime.now());
            playlistRepository.save(playlist);
            return ResponseEntity.ok(Map.of(
                "message", "Course '" + playlist.getTitle() + "' has been locked.",
                "is_locked", true
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Unlock a course — allows admins to edit/delete again. */
    @PutMapping("/courses/{id}/unlock")
    public ResponseEntity<?> unlockCourse(@PathVariable String id) {
        return playlistService.getPlaylistById(id).map(playlist -> {
            playlist.setIsLocked(false);
            playlist.setLockedBy(null);
            playlist.setLockedAt(null);
            playlistRepository.save(playlist);
            return ResponseEntity.ok(Map.of(
                "message", "Course '" + playlist.getTitle() + "' has been unlocked.",
                "is_locked", false
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ═══════════════════════════════════════════════════════════════
    //  PAYMENT MANAGEMENT
    // ═══════════════════════════════════════════════════════════════

    /** Get all payments with optional status filter. */
    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> getAllPayments(
            @RequestParam(required = false) String status) {
        if (status != null) {
            try {
                Payment.PaymentStatus ps = Payment.PaymentStatus.valueOf(status.toUpperCase());
                return ResponseEntity.ok(paymentRepository.findByStatusOrderByCreatedAtDesc(ps));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        }
        return ResponseEntity.ok(paymentRepository.findAllByOrderByCreatedAtDesc());
    }

    /** Approve (verify) a pending payment. */
    @PutMapping("/payments/{id}/approve")
    public ResponseEntity<?> approvePayment(@PathVariable String id, @RequestBody Map<String, String> body) {
        return paymentRepository.findById(id).map(payment -> {
            payment.setStatus(Payment.PaymentStatus.VERIFIED);
            payment.setVerifiedBy(body.get("verified_by"));
            payment.setVerifiedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            // Auto-enroll user after payment approval
            try {
                String uid = payment.getUserId();
                String eid = payment.getEntityId();
                if (payment.getEntityType() == Payment.EntityType.COURSE) {
                    Optional<Playlist> pOpt = playlistRepository.findById(eid);
                    String subId = pOpt.map(p -> p.getSubject() != null ? p.getSubject().getId() : null).orElse(eid);
                    if (subId != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(uid, subId)) {
                        SubjectEnrollment se = new SubjectEnrollment();
                        se.setUserId(uid);
                        se.setSubjectId(subId);
                        subjectEnrollmentRepository.save(se);
                    }
                } else if (payment.getEntityType() == Payment.EntityType.INTERNSHIP) {
                    internshipService.enroll(uid, eid);
                } else if (payment.getEntityType() == Payment.EntityType.COMBO) {
                    Optional<Playlist> pOpt = playlistRepository.findById(eid);
                    if (pOpt.isPresent()) {
                        Playlist p = pOpt.get();
                        if (p.getSubject() != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(uid, p.getSubject().getId())) {
                            SubjectEnrollment se = new SubjectEnrollment();
                            se.setUserId(uid);
                            se.setSubjectId(p.getSubject().getId());
                            subjectEnrollmentRepository.save(se);
                        }
                        if (p.getLinkedInternshipId() != null) {
                            internshipService.enroll(uid, p.getLinkedInternshipId());
                        }
                    }
                }
            } catch (Exception ignored) {}

            return ResponseEntity.ok(Map.of("message", "Payment approved", "status", "VERIFIED"));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Reject a pending payment with a reason. */
    @PutMapping("/payments/{id}/reject")
    public ResponseEntity<?> rejectPayment(@PathVariable String id, @RequestBody Map<String, String> body) {
        return paymentRepository.findById(id).map(payment -> {
            payment.setStatus(Payment.PaymentStatus.REJECTED);
            payment.setVerifiedBy(body.get("verified_by"));
            payment.setVerifiedAt(LocalDateTime.now());
            payment.setRejectionReason(body.get("reason"));
            paymentRepository.save(payment);
            return ResponseEntity.ok(Map.of("message", "Payment rejected", "status", "REJECTED"));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Payment analytics — revenue summary. */
    @GetMapping("/payments/analytics")
    public ResponseEntity<Map<String, Object>> getPaymentAnalytics() {
        List<Payment> allPayments = paymentRepository.findAll();
        Map<String, Object> analytics = new LinkedHashMap<>();

        double totalRevenue = allPayments.stream()
                .filter(p -> p.getStatus() == Payment.PaymentStatus.VERIFIED)
                .mapToDouble(p -> p.getAmount() != null ? p.getAmount() : 0)
                .sum();

        long pendingCount = paymentRepository.countByStatus(Payment.PaymentStatus.PENDING);
        long verifiedCount = paymentRepository.countByStatus(Payment.PaymentStatus.VERIFIED);
        long rejectedCount = paymentRepository.countByStatus(Payment.PaymentStatus.REJECTED);

        analytics.put("total_revenue", totalRevenue);
        analytics.put("total_payments", allPayments.size());
        analytics.put("pending_count", pendingCount);
        analytics.put("verified_count", verifiedCount);
        analytics.put("rejected_count", rejectedCount);

        return ResponseEntity.ok(analytics);
    }

    // ═══════════════════════════════════════════════════════════════
    //  FREE ENROLLMENT (100% Coupon)
    // ═══════════════════════════════════════════════════════════════

    /**
     * POST /api/super-admin/free-enroll
     * Public-facing endpoint moved here for admin control.
     * When a 100% discount code is applied, enroll the user for free.
     */
    @PostMapping("/free-enroll")
    @PreAuthorize("isAuthenticated()")  // Any logged-in user can call this
    public ResponseEntity<?> freeEnroll(@RequestBody Map<String, String> body) {
        String userId = body.get("user_id");
        String entityId = body.get("entity_id");
        String entityTypeStr = body.get("entity_type");
        String discountCodeStr = body.get("discount_code");

        if (userId == null || entityId == null || discountCodeStr == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "user_id, entity_id, and discount_code are required"));
        }

        // Validate the discount code
        Optional<DiscountCode> codeOpt = discountCodeRepository.findByCode(discountCodeStr);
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

    // ═══════════════════════════════════════════════════════════════
    //  COUPON / DISCOUNT CODE MANAGEMENT
    // ═══════════════════════════════════════════════════════════════

    /** Get all discount codes. */
    @GetMapping("/coupons")
    public ResponseEntity<List<DiscountCode>> getAllCoupons() {
        return ResponseEntity.ok(discountCodeRepository.findAll());
    }

    /** Create a new discount code. */
    @PostMapping("/coupons")
    public ResponseEntity<?> createCoupon(@RequestBody DiscountCode code) {
        // Check for duplicate code
        if (discountCodeRepository.findByCode(code.getCode()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "A coupon with this code already exists"));
        }
        DiscountCode saved = discountCodeRepository.save(code);
        return ResponseEntity.ok(saved);
    }

    /** Update a discount code. */
    @PutMapping("/coupons/{id}")
    public ResponseEntity<?> updateCoupon(@PathVariable String id, @RequestBody DiscountCode updated) {
        return discountCodeRepository.findById(id).map(existing -> {
            existing.setCode(updated.getCode());
            existing.setDiscountType(updated.getDiscountType());
            existing.setDiscountValue(updated.getDiscountValue());
            existing.setMaxUses(updated.getMaxUses());
            existing.setMinPurchaseAmount(updated.getMinPurchaseAmount());
            existing.setValidFrom(updated.getValidFrom());
            existing.setValidUntil(updated.getValidUntil());
            existing.setIsActive(updated.getIsActive());
            existing.setApplicableCourseId(updated.getApplicableCourseId());
            existing.setDescription(updated.getDescription());
            return ResponseEntity.ok(discountCodeRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    /** Delete a discount code. */
    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable String id) {
        if (!discountCodeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        discountCodeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Coupon deleted"));
    }

    /** Toggle coupon active/inactive. */
    @PutMapping("/coupons/{id}/toggle")
    public ResponseEntity<?> toggleCoupon(@PathVariable String id) {
        return discountCodeRepository.findById(id).map(code -> {
            code.setIsActive(!Boolean.TRUE.equals(code.getIsActive()));
            discountCodeRepository.save(code);
            return ResponseEntity.ok(Map.of(
                "message", "Coupon " + (code.getIsActive() ? "activated" : "deactivated"),
                "is_active", code.getIsActive()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }
}

