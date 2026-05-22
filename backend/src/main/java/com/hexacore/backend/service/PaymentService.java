package com.hexacore.backend.service;

import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.entity.PaymentConfig;
import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.repository.PaymentRepository;
import com.hexacore.backend.repository.PaymentConfigRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentConfigRepository paymentConfigRepository;
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipService internshipService;
    private final PlaylistRepository playlistRepository;

    // ─── Payment Config (QR/UPI per course) ────────────────────

    public Optional<PaymentConfig> getPaymentConfig(Payment.EntityType entityType, String entityId) {
        return paymentConfigRepository.findByEntityTypeAndEntityId(entityType, entityId);
    }

    public List<PaymentConfig> getAllConfigs() {
        return paymentConfigRepository.findAll();
    }

    public List<PaymentConfig> getActiveConfigs() {
        return paymentConfigRepository.findByIsActiveTrue();
    }

    @Transactional
    public PaymentConfig saveConfig(PaymentConfig config) {
        // Update if exists, otherwise create
        Optional<PaymentConfig> existing = paymentConfigRepository
                .findByEntityTypeAndEntityId(config.getEntityType(), config.getEntityId());
        if (existing.isPresent()) {
            PaymentConfig ex = existing.get();
            if (config.getAmount() != null) ex.setAmount(config.getAmount());
            if (config.getUpiId() != null) ex.setUpiId(config.getUpiId());
            if (config.getQrImageUrl() != null) ex.setQrImageUrl(config.getQrImageUrl());
            if (config.getBankDetails() != null) ex.setBankDetails(config.getBankDetails());
            if (config.getPaymentInstructions() != null) ex.setPaymentInstructions(config.getPaymentInstructions());
            if (config.getEntityName() != null) ex.setEntityName(config.getEntityName());
            if (config.getIsActive() != null) ex.setIsActive(config.getIsActive());
            return paymentConfigRepository.save(ex);
        }
        return paymentConfigRepository.save(config);
    }

    @Transactional
    public void deleteConfig(String id) {
        paymentConfigRepository.deleteById(id);
    }

    // ─── Payments ────────────────────

    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Payment> getPaymentsByUser(String userId) {
        return paymentRepository.findByUserId(userId);
    }

    public List<Payment> getPendingPayments() {
        return paymentRepository.findByStatusOrderByCreatedAtDesc(Payment.PaymentStatus.PENDING);
    }

    @Transactional
    public Payment submitPayment(Payment payment) {
        payment.setStatus(Payment.PaymentStatus.PENDING);
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment verifyPayment(String paymentId, String verifiedBy, boolean approved, String rejectionReason) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (approved) {
            payment.setStatus(Payment.PaymentStatus.VERIFIED);
            // Auto-enroll user after payment approval
            try {
                String uid = payment.getUserId();
                String eid = payment.getEntityId();
                if (payment.getEntityType() == Payment.EntityType.COURSE) {
                    java.util.Optional<Playlist> pOpt = playlistRepository.findById(eid);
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
                    java.util.Optional<Playlist> pOpt = playlistRepository.findById(eid);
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
            } catch (Exception e) {
                log.error("Auto-enroll failed after payment approval: {}", e.getMessage());
            }
        } else {
            payment.setStatus(Payment.PaymentStatus.REJECTED);
            payment.setRejectionReason(rejectionReason);
        }
        payment.setVerifiedBy(verifiedBy);
        payment.setVerifiedAt(LocalDateTime.now());

        return paymentRepository.save(payment);
    }

    // ─── Stats ────────────────────

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_payments", paymentRepository.count());
        stats.put("pending_payments", paymentRepository.countByStatus(Payment.PaymentStatus.PENDING));
        stats.put("verified_payments", paymentRepository.countByStatus(Payment.PaymentStatus.VERIFIED));
        stats.put("rejected_payments", paymentRepository.countByStatus(Payment.PaymentStatus.REJECTED));
        return stats;
    }
}
