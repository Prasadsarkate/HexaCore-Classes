package com.hexacore.backend.controller;

import com.hexacore.backend.entity.DiscountCode;
import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.entity.PaymentConfig;
import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.DiscountCodeRepository;
import com.hexacore.backend.repository.PaymentConfigRepository;
import com.hexacore.backend.repository.PaymentRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.GoogleDriveService;
import com.hexacore.backend.service.InternshipService;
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
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipService internshipService;
    private final GoogleDriveService googleDriveService;
    private final PaymentConfigRepository paymentConfigRepository;

    /** GET /api/payments/razorpay/payment-config?entity_type=COURSE&entity_id={id}
     *  Public endpoint — returns UPI ID, QR image, payment method etc. for a specific entity. */
    @GetMapping("/payment-config")
    public ResponseEntity<?> getPaymentConfig(
            @RequestParam("entity_type") String entityType,
            @RequestParam("entity_id") String entityId) {
        try {
            Payment.EntityType type = Payment.EntityType.valueOf(entityType.toUpperCase());
            Optional<PaymentConfig> configOpt = paymentConfigRepository.findByEntityTypeAndEntityId(type, entityId);
            if (configOpt.isEmpty() && type == Payment.EntityType.COMBO) {
                configOpt = paymentConfigRepository.findByEntityTypeAndEntityId(Payment.EntityType.COURSE, entityId);
            }
            Map<String, Object> result = new LinkedHashMap<>();
            if (configOpt.isPresent()) {
                PaymentConfig config = configOpt.get();
                result.put("found", true);
                result.put("upi_id", config.getUpiId());
                result.put("qr_image_url", config.getQrImageUrl());
                result.put("bank_details", config.getBankDetails());
                result.put("payment_instructions", config.getPaymentInstructions());
                result.put("payment_method", config.getPaymentMethod() != null ? config.getPaymentMethod() : "BOTH");
                result.put("amount", config.getAmount());
            } else {
                result.put("found", false);
                result.put("payment_method", "BOTH");
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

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
        String customName = body.get("user_name");
        String customEmail = body.get("user_email");
        String customPhone = body.get("user_phone");

        payment.setUserName(customName != null && !customName.trim().isEmpty() ? customName.trim() : (user != null ? (user.getFullName() != null ? user.getFullName() : user.getUsername()) : null));
        payment.setUserEmail(customEmail != null && !customEmail.trim().isEmpty() ? customEmail.trim() : (user != null ? user.getEmail() : null));
        payment.setUserPhone(customPhone != null && !customPhone.trim().isEmpty() ? customPhone.trim() : (user != null ? user.getPhone() : null));
        payment.setVerifiedAt(LocalDateTime.now());

        paymentRepository.save(payment);

        // Auto-enroll based on entity type
        try {
            if (entityType == Payment.EntityType.COURSE) {
                Playlist playlist = playlistRepository.findById(entityId).orElse(null);
                String subId = playlist != null && playlist.getSubject() != null ? playlist.getSubject().getId() : entityId;
                if (subId != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(userId, subId)) {
                    SubjectEnrollment se = new SubjectEnrollment();
                    se.setUserId(userId);
                    se.setSubjectId(subId);
                    subjectEnrollmentRepository.save(se);
                }
            } else if (entityType == Payment.EntityType.INTERNSHIP) {
                internshipService.enroll(userId, entityId);
            } else if (entityType == Payment.EntityType.COMBO) {
                Playlist playlist = playlistRepository.findById(entityId).orElse(null);
                if (playlist != null) {
                    if (playlist.getSubject() != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(userId, playlist.getSubject().getId())) {
                        SubjectEnrollment se = new SubjectEnrollment();
                        se.setUserId(userId);
                        se.setSubjectId(playlist.getSubject().getId());
                        subjectEnrollmentRepository.save(se);
                    }
                    if (playlist.getLinkedInternshipId() != null) {
                        internshipService.enroll(userId, playlist.getLinkedInternshipId());
                    }
                }
            }
        } catch (Exception e) {
            // Log but don't fail the payment
        }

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
    //  MANUAL PAYMENT SUBMISSION
    // ═══════════════════════════════════════════════════════════════

    /**
     * POST /api/payments/razorpay/submit-manual
     * Submit a manual payment with screenshot uploaded to Google Drive.
     */
    @PostMapping("/submit-manual")
    public ResponseEntity<?> submitManualPayment(
            @RequestParam("screenshot") org.springframework.web.multipart.MultipartFile screenshot,
            @RequestParam("user_id") String userId,
            @RequestParam("entity_id") String entityId,
            @RequestParam(value = "entity_type", defaultValue = "COURSE") String entityTypeStr,
            @RequestParam("amount") String amountStr,
            @RequestParam(value = "user_name", required = false) String userName,
            @RequestParam(value = "user_email", required = false) String userEmail,
            @RequestParam(value = "user_phone", required = false) String userPhone,
            @RequestParam(value = "transaction_id", required = false) String transactionId,
            @RequestParam(value = "discount_code", required = false) String discountCodeParam) {
        try {
            if (screenshot == null || screenshot.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Screenshot is required"));
            }

            // Upload screenshot to Google Drive
            com.hexacore.backend.entity.DriveFile driveFile = googleDriveService.uploadPdf(screenshot);
            String screenshotUrl = "drive://" + driveFile.getGoogleFileId();

            Payment.EntityType entityType = Payment.EntityType.COURSE;
            try {
                entityType = Payment.EntityType.valueOf(entityTypeStr.toUpperCase());
            } catch (IllegalArgumentException ignored) {}

            double amount = Double.parseDouble(amountStr);

            // Get user info if not provided
            if (userName == null || userEmail == null || userPhone == null) {
                User user = userRepository.findById(userId).orElse(null);
                if (user != null) {
                    if (userName == null) userName = user.getFullName() != null ? user.getFullName() : user.getUsername();
                    if (userEmail == null) userEmail = user.getEmail();
                    if (userPhone == null) userPhone = user.getPhone();
                }
            }

            Payment payment = new Payment();
            payment.setUserId(userId);
            payment.setEntityType(entityType);
            payment.setEntityId(entityId);
            payment.setAmount(amount);
            payment.setOriginalAmount(amount);
            payment.setPaymentMethod("MANUAL");
            payment.setTransactionId(transactionId);
            payment.setScreenshotUrl(screenshotUrl);
            payment.setStatus(Payment.PaymentStatus.PENDING);
            payment.setUserName(userName);
            payment.setUserEmail(userEmail);
            payment.setUserPhone(userPhone);
            payment.setDiscountCode(discountCodeParam);

            paymentRepository.save(payment);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Payment submitted for verification",
                "payment_id", payment.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

