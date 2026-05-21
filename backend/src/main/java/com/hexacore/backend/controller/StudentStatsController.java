package com.hexacore.backend.controller;

import com.hexacore.backend.entity.StudentStats;
import com.hexacore.backend.service.StudentStatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student-stats")

@RequiredArgsConstructor
public class StudentStatsController {
    private final StudentStatsService studentStatsService;

    @GetMapping
    public ResponseEntity<StudentStats> getStudentStats(@RequestParam("user_id") String userId) {
        if (userId == null || userId.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(studentStatsService.getStudentStats(userId));
    }
}
