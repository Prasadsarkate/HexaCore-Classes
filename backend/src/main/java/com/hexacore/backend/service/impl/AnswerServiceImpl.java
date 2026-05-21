package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Answer;
import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.repository.AnswerRepository;
import com.hexacore.backend.repository.DoubtRepository;
import com.hexacore.backend.service.AnswerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AnswerServiceImpl implements AnswerService {

    private final AnswerRepository answerRepository;
    private final DoubtRepository doubtRepository;

    @Override
    @Transactional
    public Answer createAnswer(Answer answer) {
        Answer savedAnswer = answerRepository.save(answer);

        // Update doubt status to answered
        Doubt doubt = answer.getDoubt();
        if (doubt != null && doubt.getId() != null) {
            doubtRepository.findById(doubt.getId()).ifPresent(d -> {
                d.setStatus(Doubt.Status.answered);
                doubtRepository.save(d);
            });
        }

        return savedAnswer;
    }

    @Override
    public Optional<Answer> getAnswerById(String id) {
        return answerRepository.findById(id);
    }

    @Override
    public List<Answer> getAnswersByDoubt(String doubtId) {
        return answerRepository.findByDoubtIdOrderByCreatedAtAsc(doubtId);
    }

    @Override
    public void deleteAnswer(String id) {
        answerRepository.deleteById(id);
    }
}
