package com.hexacore.backend.service;

import com.hexacore.backend.entity.Answer;

import java.util.List;
import java.util.Optional;

public interface AnswerService {
    Answer createAnswer(Answer answer);

    Optional<Answer> getAnswerById(String id);

    List<Answer> getAnswersByDoubt(String doubtId);

    void deleteAnswer(String id);
}
