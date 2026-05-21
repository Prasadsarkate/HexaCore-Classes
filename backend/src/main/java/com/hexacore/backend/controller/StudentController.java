package com.hexacore.backend.controller;

import com.hexacore.backend.entity.*;
import com.hexacore.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")

@RequiredArgsConstructor
public class StudentController {

    private final VideoProgressRepository videoProgressRepository;
    private final MockTestResultRepository mockTestResultRepository;
    private final RecentActivityRepository recentActivityRepository;
    private final UserRepository userRepository;

    @GetMapping("/student_stats")
    public ResponseEntity<?> getStudentStats(@RequestParam("user_id") String userId) {
        if (userId == null || userId.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User ID is required"));
        }

        // Fetch user for streak info
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = userOpt.get();

        // Calculate Stats
        List<VideoProgress> progressList = videoProgressRepository.findByUserId(userId);
        long enrolledCourses = progressList.stream()
                .map(p -> p.getPlaylist() != null ? p.getPlaylist().getId() : null)
                .filter(id -> id != null)
                .distinct()
                .count();

        long completedLessons = progressList.stream()
                .filter(p -> p.getCompleted() != null && p.getCompleted())
                .count();

        List<MockTestResult> testResults = mockTestResultRepository.findByUserId(userId);
        double avgScore = testResults.isEmpty() ? 0.0
                : testResults.stream()
                        .mapToDouble(MockTestResult::getPercentage)
                        .average()
                        .orElse(0.0);

        int totalWatchTime = progressList.stream()
                .mapToInt(p -> p.getWatchTime() != null ? p.getWatchTime() : 0)
                .sum();

        // Streak Logic: If user was active today or yesterday, keep/update streak
        int streak = 1; // Default or simplified calculation
        LocalDateTime lastActive = user.getLastActiveAt();
        if (lastActive != null) {
            long daysSinceLastActive = ChronoUnit.DAYS.between(lastActive.toLocalDate(),
                    LocalDateTime.now().toLocalDate());
            if (daysSinceLastActive > 1) {
                streak = 1; // Reset if more than 1 day gap
            }
        }

        Map<String, Object> stats = Map.of(
                "enrolled_courses", (int) enrolledCourses,
                "completed_lessons", (int) completedLessons,
                "avg_test_score", Math.round(avgScore * 10.0) / 10.0, // format to 1 decimal
                "active_streak", streak,
                "total_watch_time", totalWatchTime);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/recent_activity")
    public ResponseEntity<?> getRecentActivity(@RequestParam("user_id") String userId) {
        if (userId == null || userId.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User ID is required"));
        }

        List<RecentActivity> activities = recentActivityRepository.findTop10ByUserIdOrderByTimestampDesc(userId);

        List<Map<String, Object>> mappedActivities = activities.stream().map(a -> {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("type", a.getActivityType() != null ? a.getActivityType().toLowerCase() : "video");
            map.put("title", a.getActivityTitle());
            map.put("description", a.getActivityDescription() != null ? a.getActivityDescription() : "");
            map.put("timestamp", a.getTimestamp());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(mappedActivities);
    }
}
