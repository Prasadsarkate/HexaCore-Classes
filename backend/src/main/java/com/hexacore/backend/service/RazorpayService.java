package com.hexacore.backend.service;

import com.hexacore.backend.entity.DiscountCode;
import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.repository.DiscountCodeRepository;
import com.hexacore.backend.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.service.InternshipService;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.entity.Playlist;

import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private RazorpayClient razorpayClient;

    private final PaymentRepository paymentRepository;
    private final DiscountCodeRepository discountCodeRepository;
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipService internshipService;
    private final PlaylistRepository playlistRepository;

    public RazorpayService(PaymentRepository paymentRepository, 
                           DiscountCodeRepository discountCodeRepository,
                           SubjectEnrollmentRepository subjectEnrollmentRepository,
                           InternshipService internshipService,
                           PlaylistRepository playlistRepository) {
        this.paymentRepository = paymentRepository;
        this.discountCodeRepository = discountCodeRepository;
        this.subjectEnrollmentRepository = subjectEnrollmentRepository;
        this.internshipService = internshipService;
        this.playlistRepository = playlistRepository;
    }

    @PostConstruct
    public void init() {
        try {
            if (keyId != null && !keyId.startsWith("rzp_test_XXXX")) {
                razorpayClient = new RazorpayClient(keyId, keySecret);
                log.info("✅ Razorpay client initialized successfully");
            } else {
                log.warn("⚠️ Razorpay keys not configured. Payment gateway disabled. Update application.properties.");
            }
        } catch (Exception e) {
            log.error("❌ Failed to initialize Razorpay client: {}", e.getMessage());
        }
    }

    public String getKeyId() {
        return keyId;
    }

    public boolean isConfigured() {
        return razorpayClient != null;
    }

    /**
     * Create a Razorpay order for course purchase.
     * Returns order details including order_id needed for frontend checkout.
     */
    @Transactional
    public Map<String, Object> createOrder(String userId, String userName, String userEmail,
                                           String entityId, String entityName,
                                           double amount, String discountCodeStr, Payment.EntityType entityType) throws Exception {
        if (!isConfigured()) {
            throw new RuntimeException("Razorpay is not configured. Please add valid API keys.");
        }

        double originalAmount = amount;
        double finalAmount = amount;
        String appliedCode = null;

        // Apply discount code if provided
        if (discountCodeStr != null && !discountCodeStr.isBlank()) {
            Optional<DiscountCode> dcOpt = discountCodeRepository.findByCode(discountCodeStr.toUpperCase().trim());
            if (dcOpt.isPresent()) {
                DiscountCode dc = dcOpt.get();
                if (dc.getIsActive()) {
                    LocalDateTime now = LocalDateTime.now();
                    boolean valid = true;
                    if (dc.getValidFrom() != null && now.isBefore(dc.getValidFrom())) valid = false;
                    if (dc.getValidUntil() != null && now.isAfter(dc.getValidUntil())) valid = false;
                    if (dc.getMaxUses() > 0 && dc.getCurrentUses() >= dc.getMaxUses()) valid = false;
                    if (dc.getMinPurchaseAmount() > 0 && amount < dc.getMinPurchaseAmount()) valid = false;
                    if (dc.getApplicableCourseId() != null && !dc.getApplicableCourseId().equals(entityId)) valid = false;

                    if (valid) {
                        if (dc.getDiscountType() == DiscountCode.DiscountType.PERCENTAGE) {
                            finalAmount = amount - (amount * dc.getDiscountValue() / 100.0);
                        } else {
                            finalAmount = Math.max(0, amount - dc.getDiscountValue());
                        }
                        appliedCode = dc.getCode();
                    }
                }
            }
        }

        // Razorpay expects amount in paise (1 INR = 100 paise)
        int amountInPaise = (int) Math.round(finalAmount * 100);
        if (amountInPaise < 100) amountInPaise = 100; // Minimum ₹1

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "order_" + UUID.randomUUID().toString().substring(0, 8));

        JSONObject notes = new JSONObject();
        notes.put("user_id", userId);
        notes.put("entity_id", entityId);
        notes.put("entity_name", entityName);
        orderRequest.put("notes", notes);

        Order order = razorpayClient.orders.create(orderRequest);

        Payment payment = new Payment();
        payment.setUserId(userId);
        payment.setUserName(userName);
        payment.setUserEmail(userEmail);
        payment.setEntityType(entityType != null ? entityType : Payment.EntityType.COURSE);
        payment.setEntityId(entityId);
        payment.setAmount(finalAmount);
        payment.setOriginalAmount(originalAmount);
        payment.setPaymentMethod("RAZORPAY");
        payment.setRazorpayOrderId(order.get("id"));
        payment.setDiscountCode(appliedCode);
        payment.setStatus(Payment.PaymentStatus.PENDING);
        paymentRepository.save(payment);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("order_id", order.get("id"));
        response.put("amount", amountInPaise);
        response.put("currency", "INR");
        response.put("key_id", keyId);
        response.put("original_amount", originalAmount);
        response.put("final_amount", finalAmount);
        response.put("discount_applied", appliedCode != null);
        response.put("discount_code", appliedCode);
        response.put("entity_name", entityName);

        return response;
    }

    /**
     * Verify Razorpay payment signature after successful checkout.
     */
    @Transactional
    public Payment verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) throws Exception {
        // Verify signature
        JSONObject attributes = new JSONObject();
        attributes.put("razorpay_order_id", razorpayOrderId);
        attributes.put("razorpay_payment_id", razorpayPaymentId);
        attributes.put("razorpay_signature", razorpaySignature);

        boolean isValid = Utils.verifyPaymentSignature(attributes, keySecret);

        if (!isValid) {
            throw new RuntimeException("Invalid payment signature. Payment verification failed.");
        }

        // Find and update payment record
        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new RuntimeException("Payment record not found for order: " + razorpayOrderId));

        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        payment.setStatus(Payment.PaymentStatus.VERIFIED);
        payment.setVerifiedAt(LocalDateTime.now());

        // Increment discount code usage
        if (payment.getDiscountCode() != null) {
            discountCodeRepository.findByCode(payment.getDiscountCode()).ifPresent(dc -> {
                dc.setCurrentUses(dc.getCurrentUses() + 1);
                discountCodeRepository.save(dc);
            });
        }

        // Auto-enroll based on entity type
        String userId = payment.getUserId();
        String entityId = payment.getEntityId();
        
        try {
            if (payment.getEntityType() == Payment.EntityType.COURSE) {
                // Determine subject id. In frontend, entityId can be playlistId or subjectId.
                // Usually it passes playlistId. We should enroll them in the subject.
                Optional<Playlist> pOpt = playlistRepository.findById(entityId);
                String subId = pOpt.map(p -> p.getSubject() != null ? p.getSubject().getId() : null).orElse(entityId);
                if (subId != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(userId, subId)) {
                    SubjectEnrollment se = new SubjectEnrollment();
                    se.setUserId(userId);
                    se.setSubjectId(subId);
                    subjectEnrollmentRepository.save(se);
                }
            } else if (payment.getEntityType() == Payment.EntityType.INTERNSHIP) {
                internshipService.enroll(userId, entityId);
            } else if (payment.getEntityType() == Payment.EntityType.COMBO) {
                // entityId is the playlistId for combos
                Optional<Playlist> pOpt = playlistRepository.findById(entityId);
                if (pOpt.isPresent()) {
                    Playlist p = pOpt.get();
                    if (p.getSubject() != null && !subjectEnrollmentRepository.existsByUserIdAndSubjectId(userId, p.getSubject().getId())) {
                        SubjectEnrollment se = new SubjectEnrollment();
                        se.setUserId(userId);
                        se.setSubjectId(p.getSubject().getId());
                        subjectEnrollmentRepository.save(se);
                    }
                    if (p.getLinkedInternshipId() != null) {
                        internshipService.enroll(userId, p.getLinkedInternshipId());
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to auto-enroll user after payment: {}", e.getMessage());
        }

        return paymentRepository.save(payment);
    }
}
