package com.hexacore.backend.controller;

import com.hexacore.backend.service.RecentActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class UserProgressController {

    private final JdbcTemplate jdbcTemplate;
    private final RecentActivityService recentActivityService;
    private final com.hexacore.backend.repository.UserRepository userRepository;
    private final com.hexacore.backend.service.OtpService otpService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getProgress(
            @RequestParam("user_id") String userId,
            @RequestParam(value = "playlist_id", required = false) String playlistId,
            @RequestParam(value = "all", required = false) String all) {

        if (playlistId != null) {
            String sql = "SELECT * FROM video_progress WHERE user_id = ? AND playlist_id = ?";
            return ResponseEntity.ok(jdbcTemplate.queryForList(sql, userId, playlistId));
        } else {
            String limitClause = "true".equalsIgnoreCase(all) ? "" : "LIMIT 5";
            String sql = "SELECT p.*, v.title, v.thumbnail_url, v.duration, pl.title as playlist_title " +
                    "FROM video_progress p " +
                    "JOIN videos v ON p.video_id = v.id " +
                    "LEFT JOIN playlists pl ON p.playlist_id = pl.id " +
                    "WHERE p.user_id = ? " +
                    "ORDER BY p.last_watched_at DESC " + limitClause;
            return ResponseEntity.ok(jdbcTemplate.queryForList(sql, userId));
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> updateProgress(@RequestBody Map<String, Object> payload) {
        String userId = (String) payload.get("user_id");
        String videoId = (String) payload.get("video_id");
        String playlistId = (String) payload.get("playlist_id");
        Double watchTime = payload.containsKey("watch_time") ? Double.valueOf(payload.get("watch_time").toString())
                : 0.0;
        Boolean completed = payload.containsKey("completed") ? (Boolean) payload.get("completed") : false;

        if (userId == null || videoId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Video ID and User ID are required"));
        }

        String checkSql = "SELECT id, completed FROM video_progress WHERE user_id = ? AND video_id = ? LIMIT 1";
        List<Map<String, Object>> existing = jdbcTemplate.queryForList(checkSql, userId, videoId);

        boolean wasCompleted = false;
        if (!existing.isEmpty()) {
            Object compObj = existing.get(0).get("completed");
            if (compObj instanceof Number) {
                wasCompleted = ((Number) compObj).intValue() == 1;
            } else if (compObj instanceof Boolean) {
                wasCompleted = (Boolean) compObj;
            }

            String updateSql = "UPDATE video_progress SET watch_time = ?, watched_seconds = ?, completed = ?, playlist_id = ?, last_watched_at = NOW() WHERE user_id = ? AND video_id = ?";
            jdbcTemplate.update(updateSql, watchTime, watchTime.intValue(), completed ? 1 : 0, playlistId, userId,
                    videoId);
        } else {
            // Check enrollment limit (Max 6 courses)
            if (playlistId != null) {
                String hasPlaylistSql = "SELECT 1 FROM video_progress WHERE user_id = ? AND playlist_id = ? LIMIT 1";
                boolean alreadyEnrolled = !jdbcTemplate.queryForList(hasPlaylistSql, userId, playlistId).isEmpty();

                if (!alreadyEnrolled) {
                    String countSql = "SELECT COUNT(DISTINCT playlist_id) FROM video_progress WHERE user_id = ?";
                    Integer currentEnrollments = jdbcTemplate.queryForObject(countSql, Integer.class, userId);
                    if (currentEnrollments != null && currentEnrollments >= 6) {
                        return ResponseEntity.status(400).body(Map.of("message", "Limit Reached: You can only enroll in up to 6 courses. Please unenroll from another to start this one."));
                    }
                }
            }

            String insertSql = "INSERT INTO video_progress (id, user_id, video_id, playlist_id, watch_time, watched_seconds, completed, created_at, last_watched_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";
            jdbcTemplate.update(insertSql, UUID.randomUUID().toString(), userId, videoId, playlistId, watchTime,
                    watchTime.intValue(),
                    completed ? 1 : 0);

            // Log "Started course" if this is the first interaction with this playlist
            try {
                String playlistTitle = jdbcTemplate.queryForObject("SELECT title FROM playlists WHERE id = ?",
                        String.class, playlistId);
                recentActivityService.logActivity(userId, "course", playlistTitle != null ? playlistTitle : "a course",
                        "Started learning");
            } catch (Exception e) {
                // Ignore if playlist not found
            }
        }

        // Log Activity if newly completed
        if (completed && !wasCompleted) {
            try {
                String videoTitle = jdbcTemplate.queryForObject("SELECT title FROM videos WHERE id = ?", String.class,
                        videoId);
                recentActivityService.logActivity(userId, "video", videoTitle != null ? videoTitle : "a video",
                        "Watched completely");
            } catch (Exception e) {
                recentActivityService.logActivity(userId, "video", "a video", "Watched completely");
            }
        }

        return ResponseEntity.ok(Map.of("message", "Progress updated successfully."));
    }

    @DeleteMapping
    public ResponseEntity<Map<String, String>> deleteProgress(
            @RequestParam("user_id") String userId,
            @RequestParam("playlist_id") String playlistId,
            @RequestParam("otp") String otp) {
            
        var userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(400).body(Map.of("message", "User not found"));
        }
        
        if (!otpService.verifyOtp(userOpt.get().getEmail(), otp)) {
            return ResponseEntity.status(400).body(Map.of("message", "Invalid or Expired OTP"));
        }

        if (userId == null || playlistId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User ID and Playlist ID are required"));
        }
        
        String sql = "DELETE FROM video_progress WHERE user_id = ? AND playlist_id = ?";
        jdbcTemplate.update(sql, userId, playlistId);
        
        return ResponseEntity.ok(Map.of("message", "Unenrolled successfully."));
    }
}
