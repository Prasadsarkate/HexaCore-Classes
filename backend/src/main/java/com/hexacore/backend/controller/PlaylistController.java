package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
@RequiredArgsConstructor
public class PlaylistController {

    private final PlaylistService playlistService;
    private final UserRepository userRepository;

    private User resolveUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<Playlist>> getPlaylists(
            @RequestParam(value = "subject_id", required = false) String subjectId) {
        if (subjectId != null) {
            return ResponseEntity.ok(playlistService.getPlaylistsBySubject(subjectId));
        }
        return ResponseEntity.ok(playlistService.getAllActivePlaylists());
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<Playlist>> getPlaylistsBySubject(@PathVariable("subjectId") String subjectId) {
        return ResponseEntity.ok(playlistService.getPlaylistsBySubject(subjectId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Playlist> getPlaylistById(@PathVariable("id") String id) {
        return playlistService.getPlaylistById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Playlist> createPlaylist(
            @RequestBody Playlist playlist,
            Authentication authentication) {
        try {
            return ResponseEntity.ok(playlistService.createPlaylistManaged(playlist, resolveUser(authentication)));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(403).build();
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Playlist> updatePlaylist(
            @PathVariable("id") String id,
            @RequestBody Playlist playlist,
            Authentication authentication) {
        try {
            return ResponseEntity.ok(playlistService.updatePlaylistManaged(id, playlist, resolveUser(authentication)));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(403).build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Void> deletePlaylist(
            @PathVariable("id") String id,
            Authentication authentication) {
        try {
            playlistService.deletePlaylistManaged(id, resolveUser(authentication));
            return ResponseEntity.noContent().build();
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(403).build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
