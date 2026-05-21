package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Answer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnswerRepository extends JpaRepository<Answer, String> {
    List<Answer> findByDoubtIdOrderByCreatedAtAsc(String doubtId);
}
