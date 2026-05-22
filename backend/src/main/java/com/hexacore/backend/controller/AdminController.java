package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.entity.Certificate;
import com.hexacore.backend.entity.InternshipEnrollment;
import com.hexacore.backend.entity.Payment;
import com.hexacore.backend.entity.PaymentConfig;
import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.CertificateRepository;
import com.hexacore.backend.repository.DoubtRepository;
import com.hexacore.backend.repository.InternshipEnrollmentRepository;
import com.hexacore.backend.repository.PdfRepository;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.service.EmailService;
import com.hexacore.backend.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")

@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final PdfRepository pdfRepository;
    private final DoubtRepository doubtRepository;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalUsers = userRepository.count();
        long totalVideos = videoRepository.count();
        long totalPdfs = pdfRepository.count();
        long totalDoubts = doubtRepository.count();
        long unansweredDoubts = doubtRepository.countByStatus(Doubt.Status.pending);

        stats.put("total_users", totalUsers);
        stats.put("total_videos", totalVideos);
        stats.put("total_pdfs", totalPdfs);
        stats.put("total_doubts", totalDoubts);
        stats.put("unanswered_doubts", unansweredDoubts);

        return ResponseEntity.ok(stats);
    }
}

@RestController
@RequestMapping("/api/ops-admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
class OpsAdminControllerCompat {

    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final PaymentService paymentService;
    private final com.hexacore.backend.service.GoogleDriveService googleDriveService;
    private final CertificateRepository certificateRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @GetMapping("/enrollments/subjects")
    public ResponseEntity<List<SubjectEnrollment>> getSubjectEnrollments() {
        return ResponseEntity.ok(subjectEnrollmentRepository.findAll());
    }

    @GetMapping("/enrollments/internships")
    public ResponseEntity<List<InternshipEnrollment>> getInternshipEnrollments() {
        return ResponseEntity.ok(internshipEnrollmentRepository.findAll());
    }

    @GetMapping("/payment-configs")
    public ResponseEntity<List<PaymentConfig>> getPaymentConfigs() {
        return ResponseEntity.ok(paymentService.getAllConfigs());
    }

    @PostMapping("/payment-configs")
    public ResponseEntity<PaymentConfig> savePaymentConfig(@RequestBody PaymentConfig config) {
        return ResponseEntity.ok(paymentService.saveConfig(config));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> getPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/payments/pending")
    public ResponseEntity<List<Payment>> getPendingPayments() {
        return ResponseEntity.ok(paymentService.getPendingPayments());
    }

    @PatchMapping("/payments/{paymentId}/verify")
    public ResponseEntity<Payment> verifyPayment(
            @PathVariable String paymentId,
            @RequestBody Map<String, Object> payload,
            Authentication authentication) {
        User current = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
        boolean approved = Boolean.TRUE.equals(payload.get("approved"));
        String rejectionReason = payload.get("rejection_reason") != null ? payload.get("rejection_reason").toString() : null;
        Payment payment = paymentService.verifyPayment(paymentId, current.getId(), approved, rejectionReason);
        return ResponseEntity.ok(payment);
    }

    @PostMapping("/certificates/issue")
    public ResponseEntity<Certificate> issueCertificate(@RequestBody Map<String, Object> payload) {
        String userId = payload.get("user_id").toString();
        String certificateType = payload.getOrDefault("certificate_type", "COURSE").toString();
        String title = payload.getOrDefault("title", "Certificate").toString();
        Double score = payload.get("score") != null ? Double.parseDouble(payload.get("score").toString()) : 100.0;
        String playlistId = payload.get("playlist_id") != null ? payload.get("playlist_id").toString() : null;

        Certificate certificate = new Certificate();
        certificate.setUserId(userId);
        certificate.setPlaylistId(playlistId);
        certificate.setCertificateType(Certificate.CertificateType.valueOf(certificateType.toUpperCase()));
        certificate.setTitle(title);
        certificate.setScore(score);
        certificate.setCertificateNo("HC-" + certificateType.toUpperCase().charAt(0) + "-" + System.currentTimeMillis());
        return ResponseEntity.ok(certificateRepository.save(certificate));
    }

    @PostMapping("/emails/offer-letter")
    public ResponseEntity<?> sendOfferLetter(@RequestBody Map<String, String> payload) {
        String userId = payload.get("user_id");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        emailService.sendOfferLetter(
                userId,
                user.getEmail(),
                user.getFullName() != null ? user.getFullName() : user.getUsername(),
                payload.getOrDefault("internship_title", "Internship Program"),
                payload.getOrDefault("start_date", "TBD"),
                payload.getOrDefault("duration", "TBD"));
        return ResponseEntity.ok(Map.of("message", "Offer letter sent successfully"));
    }

    /** POST /api/ops-admin/payment-configs/upload-qr — Upload QR code image for a payment config */
    @PostMapping("/payment-configs/upload-qr")
    public ResponseEntity<?> uploadQrCode(@RequestParam("file") MultipartFile file) {
        try {
            var driveFile = googleDriveService.uploadPdf(file);
            String fileId = driveFile.getGoogleFileId();
            String driveUrl = "https://drive.google.com/uc?export=view&id=" + fileId;
            return ResponseEntity.ok(Map.of("url", driveUrl, "file_id", fileId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
