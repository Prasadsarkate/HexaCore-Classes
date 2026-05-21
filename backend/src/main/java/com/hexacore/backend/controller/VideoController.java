package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.entity.Video;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.PlaylistService;
import com.hexacore.backend.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;
    private final PlaylistService playlistService;
    private final PlaylistRepository playlistRepository;
    private final UserRepository userRepository;

    private User resolveUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private ResponseEntity<?> validatePaidHosting(Playlist playlist, Video.HostingType hostingType) {
        Playlist.CourseType ct = playlist.getCourseType() != null ? playlist.getCourseType() : Playlist.CourseType.free;
        if (ct == Playlist.CourseType.paid) {
            if (hostingType == null || hostingType != Video.HostingType.drive) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message",
                        "Paid courses must use Drive-hosted videos (video_url points to your Google Drive file/stream link)."));
            }
        }
        return null;
    }

    @GetMapping("/featured")
    public ResponseEntity<List<Video>> getFeaturedVideos() {
        return ResponseEntity.ok(videoService.getFeaturedVideos());
    }

    @GetMapping
    public ResponseEntity<List<Video>> getVideos(
            @RequestParam(value = "playlist_id", required = false) String playlistId,
            @RequestParam(value = "subject_id", required = false) String subjectId) {

        if (playlistId != null) {
            return ResponseEntity.ok(videoService.getVideosByPlaylist(playlistId));
        }
        if (subjectId != null) {
            return ResponseEntity.ok(videoService.getVideosBySubject(subjectId));
        }
        return ResponseEntity.ok(videoService.getAllVideos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Video> getVideoById(@PathVariable("id") String id) {
        return videoService.getVideoById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> createVideo(@RequestBody Video video, Authentication authentication) {
        User actor = resolveUser(authentication);
        String playlistId = video.getRelatedPlaylistId();
        if (playlistId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "playlist_id is required"));
        }
        try {
            playlistService.assertUserCanManagePlaylist(actor, playlistId);
        } catch (org.springframework.security.access.AccessDeniedException e) {
            return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
        }
        Playlist pl = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        ResponseEntity<?> hostingErr = validatePaidHosting(pl, video.getHostingType());
        if (hostingErr != null)
            return hostingErr;

        video.setUploadedBy(actor);
        return ResponseEntity.ok(videoService.createVideo(video));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> updateVideo(
            @PathVariable("id") String id,
            @RequestBody Video video,
            Authentication authentication) {
        User actor = resolveUser(authentication);
        Video current = videoService.getVideoById(id).orElse(null);
        if (current == null) {
            return ResponseEntity.notFound().build();
        }
        String playlistId = video.getRelatedPlaylistId() != null ? video.getRelatedPlaylistId()
                : current.getRelatedPlaylistId();
        if (playlistId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "playlist_id is required"));
        }
        try {
            playlistService.assertUserCanManagePlaylist(actor, playlistId);
        } catch (org.springframework.security.access.AccessDeniedException e) {
            return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
        }
        Playlist pl = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        Video.HostingType effectiveHosting = video.getHostingType() != null ? video.getHostingType()
                : current.getHostingType();
        ResponseEntity<?> hostingErr = validatePaidHosting(pl, effectiveHosting);
        if (hostingErr != null)
            return hostingErr;

        try {
            return ResponseEntity.ok(videoService.updateVideo(id, video));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> deleteVideo(@PathVariable("id") String id, Authentication authentication) {
        User actor = resolveUser(authentication);
        Video current = videoService.getVideoById(id).orElse(null);
        if (current == null) {
            return ResponseEntity.notFound().build();
        }
        String playlistId = current.getRelatedPlaylistId();
        if (playlistId == null) {
            return ResponseEntity.badRequest().build();
        }
        try {
            playlistService.assertUserCanManagePlaylist(actor, playlistId);
        } catch (org.springframework.security.access.AccessDeniedException e) {
            return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
        }
        videoService.deleteVideo(id);
        return ResponseEntity.noContent().build();
    }
}
