package com.hexacore.backend.repository;

import com.hexacore.backend.entity.InternshipEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InternshipEnrollmentRepository extends JpaRepository<InternshipEnrollment, String> {
    List<InternshipEnrollment> findByUserId(String userId);
    List<InternshipEnrollment> findByInternshipId(String internshipId);
    Optional<InternshipEnrollment> findByUserIdAndInternshipId(String userId, String internshipId);
    boolean existsByUserIdAndInternshipId(String userId, String internshipId);
    long countByInternshipId(String internshipId);
    List<InternshipEnrollment> findByStatus(InternshipEnrollment.EnrollmentStatus status);
    long countByInternshipIdAndStatus(String internshipId, InternshipEnrollment.EnrollmentStatus status);
}
