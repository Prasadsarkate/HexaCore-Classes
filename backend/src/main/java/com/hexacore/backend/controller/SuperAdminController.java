package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.entity.Certificate;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.CertificateRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Super Admin Controller
 * 
 * Exclusive endpoints for the Super Admin role.
 * Handles: User management, role assignment, platform analytics,
 * and certificate generation (Offer Letters, Internship/Project certificates).
 */
@RestController
@RequestMapping("/api/super-admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SuperAdminController {

    private final UserRepository userRepository;
    private final CertificateRepository certificateRepository;
    private final VideoRepository videoRepository;
    private final PlaylistRepository playlistRepository;
    private final PlaylistService playlistService;

    // ─── User Management (Super Admin exclusive) ────────────────────

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> assignRole(@PathVariable String id, @RequestBody Map<String, String> body) {
        String newRole = body.get("role");
        if (newRole == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Role is required"));
        }

        try {
            User.Role role = User.Role.valueOf(newRole.toLowerCase());
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setRole(role);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Role updated to " + role.name()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid role: " + newRole));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    // ─── Platform Analytics ────────────────────

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getPlatformAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("total_users", userRepository.count());
        analytics.put("total_students", userRepository.findByRole(User.Role.user).size());
        analytics.put("total_admins", userRepository.findByRole(User.Role.admin).size());
        analytics.put("total_videos", videoRepository.count());
        analytics.put("total_playlists", playlistRepository.count());
        analytics.put("total_certificates", certificateRepository.count());
        return ResponseEntity.ok(analytics);
    }

    // ─── Certificate Generation (Internship/Project) ────────────────

    @PostMapping("/certificates/generate")
    public ResponseEntity<?> generateCertificate(@RequestBody Map<String, Object> body) {
        String userId = (String) body.get("user_id");
        String type = (String) body.get("type"); // INTERNSHIP or PROJECT
        String title = (String) body.get("title");
        Double score = body.get("score") != null ? ((Number) body.get("score")).doubleValue() : 100.0;

        if (userId == null || type == null || title == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "user_id, type, and title are required"));
        }

        User user = userRepository.findById(userId)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        Certificate cert = new Certificate();
        cert.setUserId(userId);
        cert.setTitle(title);
        cert.setScore(score);
        cert.setCertificateType(Certificate.CertificateType.valueOf(type.toUpperCase()));
        cert.setCertificateNo("HC-" + type.charAt(0) + "-" + System.currentTimeMillis());

        certificateRepository.save(cert);

        Map<String, Object> response = new HashMap<>();
        response.put("certificate_id", cert.getId());
        response.put("certificate_no", cert.getCertificateNo());
        response.put("type", cert.getCertificateType());
        response.put("user", Map.of(
            "id", user.getId(),
            "name", user.getFullName() != null ? user.getFullName() : user.getUsername(),
            "email", user.getEmail()
        ));
        response.put("message", title + " certificate generated successfully");

        return ResponseEntity.ok(response);
    }

    // ─── Admin/Instructor Management ────────────────────

    @GetMapping("/instructors")
    public ResponseEntity<List<User>> getInstructors() {
        List<User> admins = userRepository.findByRole(User.Role.admin);
        return ResponseEntity.ok(admins);
    }

    /**
     * Certificate eligibility for course-completion certificates is Super Admin only.
     * Can only be enabled for paid playlists.
     */
    @PostMapping("/playlists/{id}/toggle-certificate")
    public ResponseEntity<?> togglePlaylistCertificate(@PathVariable("id") String id) {
        return playlistService.getPlaylistById(id).map(playlist -> {
            boolean nextOn = !playlist.isHasCertificate();
            Playlist.CourseType ct = playlist.getCourseType() != null ? playlist.getCourseType() : Playlist.CourseType.free;
            if (nextOn && ct != Playlist.CourseType.paid) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Certificates can only be enabled for paid courses."));
            }
            playlist.setHasCertificate(nextOn);
            return ResponseEntity.ok(playlistService.updatePlaylist(playlist.getId(), playlist));
        }).orElse(ResponseEntity.notFound().build());
    }
}
