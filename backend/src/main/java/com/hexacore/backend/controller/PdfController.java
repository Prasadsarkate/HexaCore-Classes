package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Pdf;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.PdfService;
import com.hexacore.backend.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pdfs")
@RequiredArgsConstructor
public class PdfController {

    private final PdfService pdfService;
    private final PlaylistService playlistService;
    private final UserRepository userRepository;

    private User resolveUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<Pdf>> getPdfs(
            @RequestParam(name = "limit", required = false) Integer limit,
            @RequestParam(name = "playlist_id", required = false) String playlistId,
            @RequestParam(name = "subject_id", required = false) String subjectId) {

        if (playlistId != null) {
            return ResponseEntity.ok(pdfService.getPdfsByPlaylist(playlistId));
        }
        if (subjectId != null) {
            return ResponseEntity.ok(pdfService.getPdfsBySubject(subjectId));
        }
        return ResponseEntity.ok(pdfService.getAllPdfs(limit));
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<Pdf>> getPdfsBySubject(@PathVariable("subjectId") String subjectId) {
        return ResponseEntity.ok(pdfService.getPdfsBySubject(subjectId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pdf> getPdfById(@PathVariable("id") String id) {
        return pdfService.getPdfById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> createPdf(@RequestBody Pdf pdf, Authentication authentication) {
        User actor = resolveUser(authentication);
        String playlistId = pdf.getRelatedPlaylistId();
        if (playlistId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "playlist_id is required"));
        }
        try {
            playlistService.assertUserCanManagePlaylist(actor, playlistId);
        } catch (org.springframework.security.access.AccessDeniedException e) {
            return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
        }
        return ResponseEntity.ok(pdfService.createPdf(pdf));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> updatePdf(
            @PathVariable("id") String id,
            @RequestBody Pdf pdf,
            Authentication authentication) {
        User actor = resolveUser(authentication);
        Pdf current = pdfService.getPdfById(id).orElse(null);
        if (current == null) {
            return ResponseEntity.notFound().build();
        }
        String playlistId = pdf.getRelatedPlaylistId() != null ? pdf.getRelatedPlaylistId()
                : current.getRelatedPlaylistId();
        if (playlistId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "playlist_id is required"));
        }
        try {
            playlistService.assertUserCanManagePlaylist(actor, playlistId);
        } catch (org.springframework.security.access.AccessDeniedException e) {
            return ResponseEntity.status(403).body(Map.of("message", e.getMessage()));
        }
        try {
            return ResponseEntity.ok(pdfService.updatePdf(id, pdf));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<?> deletePdf(@PathVariable("id") String id, Authentication authentication) {
        User actor = resolveUser(authentication);
        Pdf current = pdfService.getPdfById(id).orElse(null);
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
        pdfService.deletePdf(id);
        return ResponseEntity.noContent().build();
    }
}
