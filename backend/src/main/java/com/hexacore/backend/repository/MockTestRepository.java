package com.hexacore.backend.repository;

import com.hexacore.backend.entity.MockTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MockTestRepository extends JpaRepository<MockTest, String> {
    List<MockTest> findByCategoryOrderByCreatedAtDesc(String category);
    List<MockTest> findAllByOrderByCreatedAtDesc();
}
