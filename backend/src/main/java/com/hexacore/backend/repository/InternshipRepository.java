package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Internship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InternshipRepository extends JpaRepository<Internship, String> {
    List<Internship> findByIsActiveTrueOrderByCreatedAtDesc();
    List<Internship> findByStatus(Internship.InternshipStatus status);
    List<Internship> findByCreatedBy(String createdBy);
}
