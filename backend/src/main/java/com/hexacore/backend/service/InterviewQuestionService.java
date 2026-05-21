package com.hexacore.backend.service;

import com.hexacore.backend.entity.InterviewQuestion;
import com.hexacore.backend.repository.InterviewQuestionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InterviewQuestionService {

    private final InterviewQuestionRepository repository;

    public InterviewQuestionService(InterviewQuestionRepository repository) {
        this.repository = repository;
    }

    public List<InterviewQuestion> getAllQuestions() {
        return repository.findAll();
    }

    public InterviewQuestion getQuestionById(String id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Question not found"));
    }

    public InterviewQuestion createQuestion(InterviewQuestion question) {
        return repository.save(question);
    }

    public InterviewQuestion updateQuestion(String id, InterviewQuestion updated) {
        InterviewQuestion existing = getQuestionById(id);
        existing.setQuestion(updated.getQuestion());
        existing.setAnswer(updated.getAnswer());
        existing.setTopic(updated.getTopic());
        existing.setDifficulty(updated.getDifficulty());
        existing.setTags(updated.getTags());
        existing.setIsPremium(updated.getIsPremium());
        return repository.save(existing);
    }

    public void deleteQuestion(String id) {
        repository.deleteById(id);
    }
}
