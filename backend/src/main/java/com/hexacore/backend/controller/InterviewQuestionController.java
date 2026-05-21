package com.hexacore.backend.controller;

import com.hexacore.backend.entity.InterviewQuestion;
import com.hexacore.backend.service.InterviewQuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interview-questions")
public class InterviewQuestionController {

    private final InterviewQuestionService service;

    public InterviewQuestionController(InterviewQuestionService service) {
        this.service = service;
    }

    // Public endpoint to get all questions (Answers might be masked in frontend if premium)
    @GetMapping
    public ResponseEntity<List<InterviewQuestion>> getAllQuestions() {
        return ResponseEntity.ok(service.getAllQuestions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewQuestion> getQuestionById(@PathVariable String id) {
        return ResponseEntity.ok(service.getQuestionById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<InterviewQuestion> createQuestion(@RequestBody InterviewQuestion question) {
        return ResponseEntity.ok(service.createQuestion(question));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<InterviewQuestion> updateQuestion(@PathVariable String id, @RequestBody InterviewQuestion question) {
        return ResponseEntity.ok(service.updateQuestion(id, question));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> deleteQuestion(@PathVariable String id) {
        service.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }
}
