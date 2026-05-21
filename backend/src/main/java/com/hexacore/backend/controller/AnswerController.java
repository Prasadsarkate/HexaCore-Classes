package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Answer;
import com.hexacore.backend.service.AnswerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/answers")

@RequiredArgsConstructor
public class AnswerController {

    private final AnswerService answerService;

    @GetMapping("/doubt/{doubtId}")
    public ResponseEntity<List<Answer>> getAnswersByDoubt(@PathVariable("doubtId") String doubtId) {
        return ResponseEntity.ok(answerService.getAnswersByDoubt(doubtId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Answer> getAnswerById(@PathVariable("id") String id) {
        return answerService.getAnswerById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Answer> createAnswer(@RequestBody Answer answer) {
        return ResponseEntity.ok(answerService.createAnswer(answer));
    }

    @DeleteMapping(params = "id")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAnswer(@RequestParam("id") String id) {
        answerService.deleteAnswer(id);
        return ResponseEntity.noContent().build();
    }
}
