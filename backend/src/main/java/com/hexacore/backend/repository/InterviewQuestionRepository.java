package com.hexacore.backend.repository;

import com.hexacore.backend.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, String> {
    List<InterviewQuestion> findByTopic(String topic);
    List<InterviewQuestion> findByDifficulty(String difficulty);
}
