package com.hexacore.backend.service;

import com.hexacore.backend.entity.*;
import com.hexacore.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * OperationsService — Aggregated data service for the Operations Panel.
 * Provides unified stats, enrollment overview, and cross-entity queries.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OperationsService {

    private final UserRepository userRepository;
    private final PlaylistRepository playlistRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final PaymentRepository paymentRepository;
    private final CertificateRepository certificateRepository;
    private final TaskRepository taskRepository;
    private final EmailLogRepository emailLogRepository;

    /**
     * Get comprehensive operations dashboard stats.
     */
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new LinkedHashMap<>();

        // Users
        stats.put("total_users", userRepository.count());
        stats.put("total_students", userRepository.findByRole(User.Role.user).size());
        stats.put("total_admins", userRepository.findByRole(User.Role.admin).size());

        // Content
        stats.put("total_courses", playlistRepository.count());

        // Enrollments
        stats.put("total_course_enrollments", subjectEnrollmentRepository.count());

        // Internships
        stats.put("total_internships", internshipRepository.count());
        stats.put("active_internships", internshipRepository.findByIsActiveTrueOrderByCreatedAtDesc().size());
        stats.put("total_internship_enrollments", internshipEnrollmentRepository.count());

        // Payments
        stats.put("total_payments", paymentRepository.count());
        stats.put("pending_payments", paymentRepository.countByStatus(Payment.PaymentStatus.PENDING));
        stats.put("verified_payments", paymentRepository.countByStatus(Payment.PaymentStatus.VERIFIED));

        // Certificates
        stats.put("total_certificates", certificateRepository.count());

        // Tasks
        stats.put("total_tasks", taskRepository.count());

        // Emails
        stats.put("total_emails_sent", emailLogRepository.countByStatus(EmailLog.EmailStatus.SENT));

        return stats;
    }

    /**
     * Get course enrollment details — which users are enrolled in which courses.
     */
    public List<Map<String, Object>> getCourseEnrollmentDetails() {
        List<SubjectEnrollment> enrollments = subjectEnrollmentRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (SubjectEnrollment enrollment : enrollments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("enrollment_id", enrollment.getId());
            entry.put("user_id", enrollment.getUserId());
            entry.put("subject_id", enrollment.getSubjectId());
            entry.put("enrolled_at", enrollment.getEnrolledAt());

            // Get user info
            userRepository.findById(enrollment.getUserId()).ifPresent(user -> {
                entry.put("user_name", user.getFullName() != null ? user.getFullName() : user.getUsername());
                entry.put("user_email", user.getEmail());
            });

            result.add(entry);
        }

        return result;
    }

    /**
     * Get all users with their enrollment and payment status for a specific course.
     */
    public List<Map<String, Object>> getCourseUserDetails(String courseId) {
        List<Map<String, Object>> result = new ArrayList<>();
        // Get all video progress entries for this playlist
        // Users who have any progress are considered enrolled
        List<User> allUsers = userRepository.findByRole(User.Role.user);

        for (User user : allUsers) {
            // Check if user has progress in this course
            boolean hasProgress = !videoProgressRepository
                    .findByUserIdAndPlaylistId(user.getId(), courseId).isEmpty();

            if (hasProgress) {
                Map<String, Object> entry = new HashMap<>();
                entry.put("user_id", user.getId());
                entry.put("user_name", user.getFullName() != null ? user.getFullName() : user.getUsername());
                entry.put("user_email", user.getEmail());
                entry.put("enrolled", true);

                // Check payment
                List<Payment> payments = paymentRepository
                        .findByEntityTypeAndEntityId(Payment.EntityType.COURSE, courseId);
                Payment userPayment = payments.stream()
                        .filter(p -> p.getUserId().equals(user.getId()))
                        .findFirst().orElse(null);
                entry.put("payment_status", userPayment != null ? userPayment.getStatus().name() : "NONE");

                // Check certificate
                boolean hasCert = certificateRepository.existsByUserIdAndPlaylistId(user.getId(), courseId);
                entry.put("certificate_issued", hasCert);

                result.add(entry);
            }
        }

        return result;
    }
}
