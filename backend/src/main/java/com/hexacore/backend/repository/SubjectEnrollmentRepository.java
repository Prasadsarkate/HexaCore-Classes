package com.hexacore.backend.repository;

import com.hexacore.backend.entity.SubjectEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubjectEnrollmentRepository extends JpaRepository<SubjectEnrollment, String> {
    List<SubjectEnrollment> findByUserId(String userId);
    boolean existsByUserIdAndSubjectId(String userId, String subjectId);
    long countByUserId(String userId);
}
