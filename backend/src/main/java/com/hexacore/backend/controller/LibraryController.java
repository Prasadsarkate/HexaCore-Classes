package com.hexacore.backend.controller;

import com.hexacore.backend.entity.DriveFile;
import com.hexacore.backend.entity.DriveFolder;
import com.hexacore.backend.entity.Pdf;
import com.hexacore.backend.repository.DriveFileRepository;
import com.hexacore.backend.repository.DriveFolderRepository;
import com.hexacore.backend.repository.PdfRepository;
import com.hexacore.backend.service.GoogleDriveService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/library")

@RequiredArgsConstructor
public class LibraryController {

    private static final Logger log = LoggerFactory.getLogger(LibraryController.class);
    private final GoogleDriveService googleDriveService;
    private final DriveFolderRepository driveFolderRepository;
    private final PdfRepository pdfRepository;
    private final DriveFileRepository driveFileRepository;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Value("${app.backend.url}")
    private String backendUrl;

    // ═══════════════════════════════════════════════════════
    // UPLOAD PDF
    // ═══════════════════════════════════════════════════════
    @PostMapping("/upload")
    public ResponseEntity<?> uploadPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "thumbnail_url", required = false) String thumbnailUrl) {
        try {
            DriveFile driveFile = googleDriveService.uploadPdf(file);
            String streamUrl = backendUrl + "/api/library/stream/" + driveFile.getGoogleFileId();

            if (title != null && !title.isBlank()) {
                Pdf newPdf = new Pdf();
                newPdf.setTitle(title);
                newPdf.setCategory(category != null ? category : "Other");
                newPdf.setPdfUrl(streamUrl);
                newPdf.setDownloadUrl(streamUrl + "?download=true");

                if (thumbnailUrl != null && !thumbnailUrl.isBlank()) {
                    newPdf.setThumbnailUrl(thumbnailUrl);
                } else {
                    newPdf.setThumbnailUrl(
                            "https://placehold.co/600x800/22c55e/ffffff?text=" + title.replaceAll(" ", "+"));
                }

                pdfRepository.save(newPdf);
                log.info("Created Pdf entity for library: {}", title);
            }

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Successfully uploaded to Google Drive",
                    "file_id", driveFile.getGoogleFileId(),
                    "file_name", driveFile.getFileName(),
                    "stream_url", streamUrl));
        } catch (Exception e) {
            log.error("Upload failed", e);
            HashMap<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getClass().getSimpleName() + ": " + e.getMessage());
            return ResponseEntity.status(500).body(error);
        }
    }

    // ═══════════════════════════════════════════════════════
    // STREAM FILE (hides real Google Drive link)
    // ═══════════════════════════════════════════════════════
    @GetMapping("/stream/{fileId}")
    public void streamFile(@PathVariable("fileId") String fileId, HttpServletResponse response) {
        try {
            var metadata = googleDriveService.getFileMetadata(fileId);
            response.setContentType(metadata.getMimeType() != null ? metadata.getMimeType() : "application/pdf");
            response.setHeader("Content-Disposition", "inline; filename=\"" + metadata.getName() + "\"");

            googleDriveService.streamFile(fileId, response.getOutputStream());
            response.getOutputStream().flush();
        } catch (Exception e) {
            log.error("Stream failed for fileId={}", fileId, e);
            response.setStatus(500);
            try {
                response.getWriter().write("{\"error\": \"" + e.getMessage() + "\"}");
            } catch (Exception ignored) {
            }
        }
    }

    // ═══════════════════════════════════════════════════════
    // DRIVE ACCOUNT MANAGEMENT (Admin)
    // ═══════════════════════════════════════════════════════
    @GetMapping("/folders")
    public ResponseEntity<?> listFolders() {
        var all = driveFolderRepository.findAll();
        return ResponseEntity.ok(Map.of("folders", all, "total", all.size()));
    }

    @PostMapping("/add_folder")
    public ResponseEntity<?> addFolder(@RequestBody Map<String, String> payload) {
        String folderId = payload.get("folder_id");
        if (folderId == null || folderId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "folder_id is required"));
        }
        DriveFolder folder = new DriveFolder();
        folder.setFolderId(folderId);
        folder.setEmailOwner(payload.getOrDefault("email_owner", "Unknown"));
        driveFolderRepository.save(folder);
        return ResponseEntity.ok(Map.of("message", "Folder added. Now authorize via OAuth2."));
    }

    // ═══════════════════════════════════════════════════════
    // OAUTH2 FLOW (link Gmail accounts)
    // ═══════════════════════════════════════════════════════
    @GetMapping("/oauth/authorize")
    public ResponseEntity<?> startOAuth(@RequestParam("folder_id") String folderId) {
        try {
            String url = googleDriveService.getOAuthAuthorizeUrl(folderId);
            return ResponseEntity.ok(Map.of("authorize_url", url));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/oauth/callback")
    public void handleOAuthCallback(
            @RequestParam("code") String code,
            @RequestParam(value = "state", required = false) String folderId,
            HttpServletResponse response) {
        try {
            Map<String, String> tokens = googleDriveService.exchangeCodeForTokens(code);
            String refreshToken = tokens.get("refresh_token");
            String email = tokens.get("email");

            if (refreshToken == null || refreshToken.isBlank()) {
                response.sendRedirect(frontendUrl + "/admin?oauth=error&msg=no_refresh_token");
                return;
            }

            if (folderId != null && !folderId.isBlank() && !"undefined".equalsIgnoreCase(folderId)) {
                // Update existing folder with refresh token
                var folder = driveFolderRepository.findAll().stream()
                        .filter(f -> f.getFolderId().equals(folderId))
                        .findFirst();
                if (folder.isPresent()) {
                    folder.get().setRefreshToken(refreshToken);
                    folder.get().setEmailOwner(email);
                    driveFolderRepository.save(folder.get());
                    log.info("OAuth2 linked: {} → folder {}", email, folderId);
                } else {
                    // Create new folder entry
                    DriveFolder newFolder = new DriveFolder();
                    newFolder.setFolderId(folderId);
                    newFolder.setRefreshToken(refreshToken);
                    newFolder.setEmailOwner(email);
                    driveFolderRepository.save(newFolder);
                    log.info("OAuth2 created new folder: {} → {}", email, folderId);
                }
            } else {
                // No folder_id — create without one (user can add later)
                DriveFolder newFolder = new DriveFolder();
                newFolder.setFolderId("root"); // Upload to root of that account's Drive
                newFolder.setRefreshToken(refreshToken);
                newFolder.setEmailOwner(email);
                driveFolderRepository.save(newFolder);
                log.info("OAuth2 linked to root: {}", email);
            }

            response.sendRedirect(frontendUrl + "/admin?oauth=success&email=" + email);
        } catch (Exception e) {
            log.error("OAuth callback failed", e);
            try {
                response.sendRedirect(frontendUrl + "/admin?oauth=error&msg=" + e.getMessage());
            } catch (Exception ignored) {
            }
        }
    }

    @GetMapping("/reset_quotas")
    public ResponseEntity<?> resetQuotas() {
        var all = driveFolderRepository.findAll();
        for (DriveFolder f : all) {
            f.setStorageFull(false);
            f.setStorageUsedBytes(0L);
            driveFolderRepository.save(f);
        }
        return ResponseEntity.ok(Map.of("message", "Storage full flags reset for " + all.size() + " accounts."));
    }
    // ═══════════════════════════════════════════════════════
    // DELETE FOLDER (Admin)
    // ═══════════════════════════════════════════════════════
    @DeleteMapping("/folders/{id}")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<?> deleteFolder(@PathVariable("id") Long id) {
        try {
            // 1. Delete associated drive files metadata to avoid foreign key errors
            driveFileRepository.deleteByDriveFolderId(id);
            // 2. Delete the Drive account folder node
            driveFolderRepository.deleteById(id);
            log.info("Deleted Drive folder id={} cleanly.", id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Folder and file metadata deleted."));
        } catch (Exception e) {
            log.error("Failed to delete folder id={}", id, e);
            return ResponseEntity.status(500).body(Map.of("success", false, "message", "Delete failed: " + e.getMessage()));
        }
    }
}
