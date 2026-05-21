package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Bookmark;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.BookmarkRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.repository.PdfRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookmarks")
@RequiredArgsConstructor
public class BookmarkController {

    private final BookmarkRepository bookmarkRepository;
    private final UserRepository userRepository;
    private final PlaylistRepository playlistRepository;
    private final VideoRepository videoRepository;
    private final PdfRepository pdfRepository;

    @GetMapping
    public ResponseEntity<List<Bookmark>> getBookmarks(@RequestParam("user_id") String userId) {
        return ResponseEntity.ok(bookmarkRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    @PostMapping
    public ResponseEntity<?> createBookmark(@RequestBody Map<String, String> payload) {
        String userId = payload.get("user_id");
        String playlistId = payload.get("playlist_id");
        String videoId = payload.get("video_id");
        String pdfId = payload.get("pdf_id");

        if (userId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User ID is required"));
        }

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }

        Bookmark bookmark = new Bookmark();
        bookmark.setUser(user);

        if (playlistId != null) {
            Optional<Bookmark> existing = bookmarkRepository.findByUserIdAndPlaylistId(userId, playlistId);
            if (existing.isPresent()) {
                return ResponseEntity.ok(existing.get());
            }
            playlistRepository.findById(playlistId).ifPresent(bookmark::setPlaylist);
        } else if (videoId != null) {
            Optional<Bookmark> existing = bookmarkRepository.findByUserIdAndVideoId(userId, videoId);
            if (existing.isPresent()) {
                return ResponseEntity.ok(existing.get());
            }
            videoRepository.findById(videoId).ifPresent(bookmark::setVideo);
        } else if (pdfId != null) {
            Optional<Bookmark> existing = bookmarkRepository.findByUserIdAndPdfId(userId, pdfId);
            if (existing.isPresent()) {
                return ResponseEntity.ok(existing.get());
            }
            pdfRepository.findById(pdfId).ifPresent(bookmark::setPdf);
        } else {
            return ResponseEntity.badRequest().body(Map.of("message", "Item ID is required"));
        }

        Bookmark saved = bookmarkRepository.save(bookmark);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeBookmark(@PathVariable("id") String id) {
        bookmarkRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkBookmark(
            @RequestParam("user_id") String userId,
            @RequestParam(value = "playlist_id", required = false) String playlistId,
            @RequestParam(value = "video_id", required = false) String videoId,
            @RequestParam(value = "pdf_id", required = false) String pdfId) {
        
        boolean exists = false;
        String bookmarkId = null;

        if (playlistId != null) {
            Optional<Bookmark> b = bookmarkRepository.findByUserIdAndPlaylistId(userId, playlistId);
            exists = b.isPresent();
            if (exists) bookmarkId = b.get().getId();
        } else if (videoId != null) {
             Optional<Bookmark> b = bookmarkRepository.findByUserIdAndVideoId(userId, videoId);
            exists = b.isPresent();
            if (exists) bookmarkId = b.get().getId();
        } else if (pdfId != null) {
             Optional<Bookmark> b = bookmarkRepository.findByUserIdAndPdfId(userId, pdfId);
            exists = b.isPresent();
            if (exists) bookmarkId = b.get().getId();
        }

        return ResponseEntity.ok(Map.of("exists", exists, "id", bookmarkId != null ? bookmarkId : ""));
    }
}
