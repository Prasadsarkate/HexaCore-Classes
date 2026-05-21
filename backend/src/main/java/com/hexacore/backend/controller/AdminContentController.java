package com.hexacore.backend.controller;

import com.hexacore.backend.entity.User;
import com.hexacore.backend.entity.Video;
import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin Content Controller
 * 
 * Handles content management with strict data isolation.
 * Each Admin/Instructor can ONLY see and manage their own uploaded content.
 * Super Admins can see all content across all admins.
 */
@RestController
@RequestMapping("/api/admin/content")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminContentController {

    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final PlaylistRepository playlistRepository;

    // ─── Helpers ────────────────────

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    private boolean isSuperAdmin(User user) {
        return user.getRole() == User.Role.super_admin;
    }

    private void enforceOwnership(Video video, User currentUser) {
        if (!isSuperAdmin(currentUser)) {
            if (video.getUploadedBy() == null || !video.getUploadedBy().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException("You can only manage your own content.");
            }
        }
    }

    // ─── Playlists (scoped for instructor admin UI) ────────────────────

    /**
     * Instructor admins see only playlists they own; Super Admin sees all.
     * Legacy playlists without owner are visible only to Super Admin.
     */
    @GetMapping("/playlists")
    public ResponseEntity<List<Playlist>> getManagedPlaylists() {
        User current = getCurrentUser();
        if (isSuperAdmin(current)) {
            return ResponseEntity.ok(playlistRepository.findAll());
        }
        return ResponseEntity.ok(playlistRepository.findByOwner_IdOrderByOrderIndexAsc(current.getId()));
    }

    // ─── Video CRUD (Isolated) ────────────────────

    /**
     * GET /api/admin/content/videos
     * Admin: returns only their uploaded videos
     * Super Admin: returns all videos
     */
    @GetMapping("/videos")
    public ResponseEntity<List<Video>> getMyVideos() {
        User current = getCurrentUser();
        List<Video> videos;
        if (isSuperAdmin(current)) {
            videos = videoRepository.findAll();
        } else {
            videos = videoRepository.findByUploadedById(current.getId());
        }
        return ResponseEntity.ok(videos);
    }

    @PostMapping("/videos")
    public ResponseEntity<?> uploadVideo(@RequestBody Video video) {
        User current = getCurrentUser();
        video.setUploadedBy(current);
        Video saved = videoRepository.save(video);
        return ResponseEntity.ok(Map.of(
            "message", "Video uploaded successfully",
            "video_id", saved.getId()
        ));
    }

    @PutMapping("/videos/{id}")
    public ResponseEntity<?> updateVideo(@PathVariable String id, @RequestBody Video videoData) {
        User current = getCurrentUser();
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found"));
        enforceOwnership(video, current);

        video.setTitle(videoData.getTitle());
        video.setDescription(videoData.getDescription());
        video.setThumbnailUrl(videoData.getThumbnailUrl());
        video.setVideoUrl(videoData.getVideoUrl());
        video.setDuration(videoData.getDuration());
        video.setOrderIndex(videoData.getOrderIndex());
        if (videoData.getS3ObjectKey() != null) {
            video.setS3ObjectKey(videoData.getS3ObjectKey());
        }
        if (videoData.getHostingType() != null) {
            video.setHostingType(videoData.getHostingType());
        }

        videoRepository.save(video);
        return ResponseEntity.ok(Map.of("message", "Video updated"));
    }

    @DeleteMapping("/videos/{id}")
    public ResponseEntity<?> deleteVideo(@PathVariable String id) {
        User current = getCurrentUser();
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Video not found"));
        enforceOwnership(video, current);

        videoRepository.delete(video);
        return ResponseEntity.ok(Map.of("message", "Video deleted"));
    }

    // ─── Dashboard Stats (Isolated) ────────────────────

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getMyStats() {
        User current = getCurrentUser();
        Map<String, Object> stats = new java.util.HashMap<>();

        if (isSuperAdmin(current)) {
            stats.put("total_videos", videoRepository.count());
            stats.put("total_playlists", playlistRepository.count());
            stats.put("role", "super_admin");
        } else {
            List<Video> myVideos = videoRepository.findByUploadedById(current.getId());
            stats.put("total_videos", myVideos.size());
            stats.put("total_playlists", playlistRepository.findByOwner_IdOrderByOrderIndexAsc(current.getId()).size());
            stats.put("role", "admin");
        }
        stats.put("user_id", current.getId());
        stats.put("name", current.getFullName() != null ? current.getFullName() : current.getUsername());

        return ResponseEntity.ok(stats);
    }
}
