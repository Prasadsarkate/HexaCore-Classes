package com.hexacore.backend.controller;

import com.hexacore.backend.service.AutomatedContentService;
import com.hexacore.backend.service.TaskProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/automation")
@RequiredArgsConstructor
public class AiAutomationController {

    private final AutomatedContentService automatedContentService;
    private final com.hexacore.backend.service.AiContentGenerator aiContentGenerator;
    private final TaskProgressService taskProgressService;

    @PostMapping("/trigger_articles")
    public ResponseEntity<?> triggerArticles(
            @RequestParam(name = "count", defaultValue = "1") int count,
            @RequestParam(name = "platformName", required = false) String platformName,
            @RequestParam(name = "instructions", required = false) String instructions,
            @RequestParam(name = "topic", required = false) String topic) {
        try {
            String taskId = automatedContentService.generateArticles(count, platformName, instructions, topic);
            return ResponseEntity.ok(Map.of("taskId", taskId, "message", "Article generation started"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/trigger_tests")
    public ResponseEntity<?> triggerTests(
            @RequestParam(name = "count", defaultValue = "1") int count,
            @RequestParam(name = "platformName", required = false) String platformName,
            @RequestParam(name = "instructions", required = false) String instructions,
            @RequestParam(name = "topic", required = false) String topic) {
        try {
            String taskId = automatedContentService.generateTests(count, platformName, instructions, topic);
            return ResponseEntity.ok(Map.of("taskId", taskId, "message", "Mock test generation started"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/progress/{taskId}")
    public ResponseEntity<?> getProgress(@PathVariable(name = "taskId") String taskId) {
        TaskProgressService.TaskProgress progress = taskProgressService.getProgress(taskId);
        if (progress == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(progress);
    }

    @PostMapping("/test_ai")
    public ResponseEntity<?> testAi() {
        try {
            String response = aiContentGenerator.testAiConnection();
            return ResponseEntity.ok(Map.of("raw_response", response != null ? response : "NULL"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
