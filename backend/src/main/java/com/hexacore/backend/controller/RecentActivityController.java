package com.hexacore.backend.controller;

import com.hexacore.backend.entity.RecentActivity;
import com.hexacore.backend.service.RecentActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recent-activity")

@RequiredArgsConstructor
public class RecentActivityController {
    private final RecentActivityService recentActivityService;

    @GetMapping
    public ResponseEntity<List<RecentActivity>> getRecentActivity(@RequestParam("user_id") String userId) {
        if (userId == null || userId.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(recentActivityService.getRecentActivity(userId));
    }
}
