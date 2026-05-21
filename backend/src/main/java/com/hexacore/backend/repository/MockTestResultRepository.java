package com.hexacore.backend.repository;

import com.hexacore.backend.entity.MockTestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MockTestResultRepository extends JpaRepository<MockTestResult, String> {
    @org.springframework.data.jpa.repository.Query("SELECT mtr FROM MockTestResult mtr WHERE mtr.userId = :userId")
    List<MockTestResult> findByUserId(@org.springframework.data.repository.query.Param("userId") String userId);
}
