package com.hexacore.backend.repository;

import com.hexacore.backend.entity.DiscountCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiscountCodeRepository extends JpaRepository<DiscountCode, String> {

    Optional<DiscountCode> findByCode(String code);

    boolean existsByCode(String code);

    List<DiscountCode> findByIsActiveTrueOrderByCreatedAtDesc();

    List<DiscountCode> findAllByOrderByCreatedAtDesc();

    List<DiscountCode> findByApplicableCourseId(String courseId);
}
