package com.hexacore.backend.controller;

import com.hexacore.backend.dto.LeaderboardEntryDto;
import com.hexacore.backend.service.LeaderboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")

@RequiredArgsConstructor
public class LeaderboardController {
    private final LeaderboardService leaderboardService;

    @GetMapping
    public ResponseEntity<List<LeaderboardEntryDto>> getLeaderboard(
            @RequestParam(value = "period", defaultValue = "all") String period) {
        return ResponseEntity.ok(leaderboardService.getLeaderboard(period));
    }
}
