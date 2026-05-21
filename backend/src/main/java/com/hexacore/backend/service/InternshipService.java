package com.hexacore.backend.service;

import com.hexacore.backend.entity.Internship;
import com.hexacore.backend.entity.InternshipEnrollment;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.InternshipRepository;
import com.hexacore.backend.repository.InternshipEnrollmentRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InternshipService {

    private final InternshipRepository internshipRepository;
    private final InternshipEnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;

    // ─── CRUD ────────────────────────────────────────────────

    public List<Internship> getAllInternships() {
        return internshipRepository.findByIsActiveTrueOrderByCreatedAtDesc();
    }

    public List<Internship> getAllInternshipsAdmin() {
        return internshipRepository.findAll();
    }

    public Optional<Internship> getById(String id) {
        return internshipRepository.findById(id);
    }

    @Transactional
    public Internship create(Internship internship) {
        return internshipRepository.save(internship);
    }

    @Transactional
    public Internship update(String id, Internship data) {
        Internship existing = internshipRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Internship not found"));

        if (data.getTitle() != null) existing.setTitle(data.getTitle());
        if (data.getDescription() != null) existing.setDescription(data.getDescription());
        if (data.getDurationWeeks() != null) existing.setDurationWeeks(data.getDurationWeeks());
        if (data.getStartDate() != null) existing.setStartDate(data.getStartDate());
        if (data.getEndDate() != null) existing.setEndDate(data.getEndDate());
        if (data.getStatus() != null) existing.setStatus(data.getStatus());
        if (data.getMaxParticipants() != null) existing.setMaxParticipants(data.getMaxParticipants());
        if (data.getThumbnailUrl() != null) existing.setThumbnailUrl(data.getThumbnailUrl());
        if (data.getRequirements() != null) existing.setRequirements(data.getRequirements());
        if (data.getSkills() != null) existing.setSkills(data.getSkills());
        if (data.getCertificateEnabled() != null) existing.setCertificateEnabled(data.getCertificateEnabled());
        if (data.getOfferLetterEnabled() != null) existing.setOfferLetterEnabled(data.getOfferLetterEnabled());
        if (data.getIsActive() != null) existing.setIsActive(data.getIsActive());

        return internshipRepository.save(existing);
    }

    @Transactional
    public void delete(String id) {
        internshipRepository.deleteById(id);
    }

    // ─── Enrollment ────────────────────────────────────────────

    @Transactional
    public InternshipEnrollment enroll(String userId, String internshipId) {
        if (enrollmentRepository.existsByUserIdAndInternshipId(userId, internshipId)) {
            throw new RuntimeException("Already enrolled in this internship");
        }

        Internship internship = internshipRepository.findById(internshipId)
                .orElseThrow(() -> new RuntimeException("Internship not found"));

        if (internship.getMaxParticipants() != null && internship.getCurrentParticipants() != null
                && internship.getCurrentParticipants() >= internship.getMaxParticipants()) {
            throw new RuntimeException("Internship is full");
        }

        InternshipEnrollment enrollment = new InternshipEnrollment();
        enrollment.setUserId(userId);
        enrollment.setInternshipId(internshipId);
        enrollment.setStatus(InternshipEnrollment.EnrollmentStatus.ENROLLED);

        // Increment participant count
        internship.setCurrentParticipants(
                (internship.getCurrentParticipants() != null ? internship.getCurrentParticipants() : 0) + 1);
        internshipRepository.save(internship);

        return enrollmentRepository.save(enrollment);
    }

    public List<InternshipEnrollment> getUserEnrollments(String userId) {
        return enrollmentRepository.findByUserId(userId);
    }

    public List<InternshipEnrollment> getInternshipEnrollments(String internshipId) {
        return enrollmentRepository.findByInternshipId(internshipId);
    }

    @Transactional
    public InternshipEnrollment updateEnrollmentStatus(String enrollmentId, InternshipEnrollment.EnrollmentStatus status) {
        InternshipEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found"));
        enrollment.setStatus(status);
        if (status == InternshipEnrollment.EnrollmentStatus.COMPLETED) {
            enrollment.setCompletedAt(LocalDateTime.now());
            enrollment.setProgressPercentage(100.0);
        }
        return enrollmentRepository.save(enrollment);
    }

    @Transactional
    public InternshipEnrollment updateProgress(String enrollmentId, double progress) {
        InternshipEnrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new RuntimeException("Enrollment not found"));
        enrollment.setProgressPercentage(progress);
        if (progress >= 100.0) {
            enrollment.setStatus(InternshipEnrollment.EnrollmentStatus.COMPLETED);
            enrollment.setCompletedAt(LocalDateTime.now());
        } else if (progress > 0) {
            enrollment.setStatus(InternshipEnrollment.EnrollmentStatus.IN_PROGRESS);
        }
        return enrollmentRepository.save(enrollment);
    }

    // ─── Stats ────────────────────────────────────────────

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_internships", internshipRepository.count());
        stats.put("active_internships", internshipRepository.findByIsActiveTrueOrderByCreatedAtDesc().size());
        stats.put("total_enrollments", enrollmentRepository.count());
        stats.put("completed_enrollments", enrollmentRepository.findByStatus(InternshipEnrollment.EnrollmentStatus.COMPLETED).size());
        return stats;
    }
}
