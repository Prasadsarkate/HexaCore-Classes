package com.hexacore.backend.repository;

import com.hexacore.backend.entity.MockTestQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MockTestQuestionRepository extends JpaRepository<MockTestQuestion, String> {
    List<MockTestQuestion> findByTest_Id(String testId);
}
