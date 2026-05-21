package com.hexacore.backend.controller;

import com.hexacore.backend.dto.YoutubePlaylistImportRequest;
import com.hexacore.backend.dto.YoutubePlaylistImportResponse;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.PlaylistService;
import com.hexacore.backend.service.YoutubeImportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/yt_playlist_import")
@RequiredArgsConstructor
public class YoutubeImportController {

    private final YoutubeImportService youtubeImportService;
    private final PlaylistService playlistService;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<YoutubePlaylistImportResponse> importPlaylist(
            @RequestBody YoutubePlaylistImportRequest request,
            Authentication authentication) {
        User u = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        playlistService.assertUserCanManagePlaylist(u, request.getPlaylist_id());
        return ResponseEntity.ok(youtubeImportService.importPlaylist(request));
    }
}
