package com.hexacore.backend.service;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.ByteArrayContent;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.drive.Drive;
import com.google.api.services.drive.DriveScopes;
import com.google.api.services.drive.model.File;
import com.google.api.services.drive.model.Permission;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.AccessToken;
import com.google.auth.oauth2.GoogleCredentials;
import com.hexacore.backend.entity.DriveFile;
import com.hexacore.backend.entity.DriveFolder;
import com.hexacore.backend.repository.DriveFileRepository;
import com.hexacore.backend.repository.DriveFolderRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GoogleDriveService {

    private static final Logger log = LoggerFactory.getLogger(GoogleDriveService.class);
    private final DriveFolderRepository driveFolderRepository;
    private final DriveFileRepository driveFileRepository;
    private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private static final String APPLICATION_NAME = "HexaCore Drive Manager";

    @Value("${app.backend.url}")
    private String backendUrl;

    // ═══════════════════════════════════════════════════════
    // SERVICE ACCOUNT DRIVE (for reading / streaming files)
    // ═══════════════════════════════════════════════════════
    private Drive serviceAccountDrive;

    private Drive getServiceAccountDrive() throws Exception {
        if (serviceAccountDrive == null) {
            InputStream in = GoogleDriveService.class.getResourceAsStream("/credentials.json");
            if (in == null)
                throw new RuntimeException("credentials.json not found!");
            GoogleCredentials credentials = GoogleCredentials.fromStream(in)
                    .createScoped(Collections.singleton(DriveScopes.DRIVE_READONLY));
            serviceAccountDrive = new Drive.Builder(
                    GoogleNetHttpTransport.newTrustedTransport(),
                    JSON_FACTORY,
                    new HttpCredentialsAdapter(credentials))
                    .setApplicationName(APPLICATION_NAME)
                    .build();
        }
        return serviceAccountDrive;
    }

    // ═══════════════════════════════════════════════════════
    // OAUTH2 DRIVE (for uploading using user's quota)
    // ═══════════════════════════════════════════════════════
    private Drive buildDriveForAccount(DriveFolder folder) throws Exception {
        if (folder.getRefreshToken() == null || folder.getRefreshToken().isBlank()) {
            throw new RuntimeException("No refresh token for account: " + folder.getEmailOwner()
                    + ". Please authorize this account via Admin Panel.");
        }

        // Exchange refresh token for access token
        String accessToken = exchangeRefreshToken(folder.getRefreshToken());

        GoogleCredentials credentials = GoogleCredentials.create(new AccessToken(accessToken, null));
        return new Drive.Builder(
                GoogleNetHttpTransport.newTrustedTransport(),
                JSON_FACTORY,
                new HttpCredentialsAdapter(credentials))
                .setApplicationName(APPLICATION_NAME)
                .build();
    }

    private String exchangeRefreshToken(String refreshToken) throws Exception {
        // Read OAuth client config
        InputStream in = GoogleDriveService.class.getResourceAsStream("/oauth_client.json");
        if (in == null)
            throw new RuntimeException("oauth_client.json not found!");
        String json = new String(in.readAllBytes());

        // Parse client_id and client_secret from JSON
        com.google.gson.JsonObject root = com.google.gson.JsonParser.parseString(json).getAsJsonObject();
        com.google.gson.JsonObject web = root.getAsJsonObject("web");
        String clientId = web.get("client_id").getAsString();
        String clientSecret = web.get("client_secret").getAsString();
        String tokenUri = web.get("token_uri").getAsString();

        // Exchange refresh token for access token
        String body = "client_id=" + clientId
                + "&client_secret=" + clientSecret
                + "&refresh_token=" + refreshToken
                + "&grant_type=refresh_token";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(tokenUri))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new RuntimeException("Token exchange failed: " + response.body());
        }

        com.google.gson.JsonObject tokenResponse = com.google.gson.JsonParser
                .parseString(response.body()).getAsJsonObject();
        return tokenResponse.get("access_token").getAsString();
    }

    // ═══════════════════════════════════════════════════════
    // UPLOAD (uses OAuth2 per account, auto-failover)
    // ═══════════════════════════════════════════════════════
    public DriveFile uploadPdf(MultipartFile uploadedFile) throws Exception {
        List<DriveFolder> folders = driveFolderRepository.findAll();
        List<DriveFolder> available = new java.util.ArrayList<>();
        for (DriveFolder f : folders) {
            boolean isActive = !Boolean.FALSE.equals(f.getActive());
            boolean isFull = Boolean.TRUE.equals(f.getStorageFull());
            boolean hasToken = f.getRefreshToken() != null && !f.getRefreshToken().isBlank();

            log.info("  id={}, email={}, active={}, full={}, hasToken={}",
                    f.getId(), f.getEmailOwner(), f.getActive(), f.getStorageFull(), hasToken);

            if (isActive && !isFull && hasToken) {
                available.add(f);
            }
        }

        if (available.isEmpty()) {
            throw new RuntimeException("No authorized drive accounts with remaining capacity. "
                    + "Add accounts via Admin Panel OAuth2 flow.");
        }

        Exception lastError = null;
        for (DriveFolder folder : available) {
            try {
                return attemptUpload(uploadedFile, folder);
            } catch (Exception e) {
                log.warn("Account {} failed upload: {}. Trying next.", folder.getEmailOwner(), e.getMessage());
                lastError = e;
                if (e instanceof com.google.api.client.googleapis.json.GoogleJsonResponseException) {
                    com.google.api.client.googleapis.json.GoogleJsonResponseException je = (com.google.api.client.googleapis.json.GoogleJsonResponseException) e;
                    if (je.getStatusCode() == 403 && je.getMessage().toLowerCase().contains("quota")) {
                        folder.setStorageFull(true);
                        driveFolderRepository.save(folder);
                    }
                }
            }
        }

        throw new RuntimeException("All drive accounts are full! Last error: "
                + (lastError != null ? lastError.getMessage() : "unknown"));
    }

    private DriveFile attemptUpload(MultipartFile uploadedFile, DriveFolder folder) throws Exception {
        Drive drive = buildDriveForAccount(folder);

        File fileMetadata = new File();
        fileMetadata.setName(uploadedFile.getOriginalFilename());
        if (folder.getFolderId() == null || folder.getFolderId().isBlank() || "undefined".equalsIgnoreCase(folder.getFolderId())) {
            throw new RuntimeException("Target folder ID is invalid ('" + folder.getFolderId() + "'). Please update it in the Admin Panel.");
        }
        fileMetadata.setParents(Collections.singletonList(folder.getFolderId()));

        byte[] fileBytes = uploadedFile.getBytes();
        ByteArrayContent mediaContent = new ByteArrayContent(
                uploadedFile.getContentType() != null ? uploadedFile.getContentType() : "application/pdf",
                fileBytes);

        log.info("Uploading to account={}, folder={}, file={}, size={}",
                folder.getEmailOwner(), folder.getFolderId(),
                uploadedFile.getOriginalFilename(), fileBytes.length);

        File file = drive.files().create(fileMetadata, mediaContent)
                .setFields("id, webViewLink, webContentLink, size")
                .execute();

        log.info("Upload OK! fileId={}", file.getId());

        // Make file readable by anyone (so service account can stream it)
        Permission permission = new Permission().setType("anyone").setRole("reader");
        drive.permissions().create(file.getId(), permission).execute();

        // Update folder usage
        folder.setLastUsedAt(LocalDateTime.now());
        folder.setStorageUsedBytes(
                (folder.getStorageUsedBytes() != null ? folder.getStorageUsedBytes() : 0L) + fileBytes.length);
        driveFolderRepository.save(folder);

        // Save file metadata to our DB
        DriveFile driveFile = new DriveFile();
        driveFile.setFileName(uploadedFile.getOriginalFilename());
        driveFile.setGoogleFileId(file.getId());
        driveFile.setMimeType(uploadedFile.getContentType());
        driveFile.setFileSize((long) fileBytes.length);
        driveFile.setDriveFolder(folder);
        driveFileRepository.save(driveFile);

        return driveFile;
    }

    // ═══════════════════════════════════════════════════════
    // STREAM / DOWNLOAD (uses service account - hides link)
    // ═══════════════════════════════════════════════════════
    public void streamFile(String googleFileId, OutputStream outputStream) throws Exception {
        Drive drive = getServiceAccountDrive();
        drive.files().get(googleFileId).executeMediaAndDownloadTo(outputStream);
    }

    public File getFileMetadata(String googleFileId) throws Exception {
        Drive drive = getServiceAccountDrive();
        return drive.files().get(googleFileId).setFields("id, name, mimeType, size").execute();
    }

    // ═══════════════════════════════════════════════════════
    // OAUTH2 FLOW (for adding new Gmail accounts)
    // ═══════════════════════════════════════════════════════
    public String getOAuthAuthorizeUrl(String folderId) throws Exception {
        InputStream in = GoogleDriveService.class.getResourceAsStream("/oauth_client.json");
        if (in == null)
            throw new RuntimeException("oauth_client.json not found!");
        String json = new String(in.readAllBytes());

        com.google.gson.JsonObject root = com.google.gson.JsonParser.parseString(json).getAsJsonObject();
        com.google.gson.JsonObject web = root.getAsJsonObject("web");
        String clientId = web.get("client_id").getAsString();
        String redirectUri = (backendUrl != null && !backendUrl.isBlank()) 
            ? backendUrl + "/api/library/oauth/callback"
            : web.getAsJsonArray("redirect_uris").get(0).getAsString();

        return "https://accounts.google.com/o/oauth2/v2/auth"
                + "?client_id=" + clientId
                + "&redirect_uri=" + java.net.URLEncoder.encode(redirectUri, "UTF-8")
                + "&response_type=code"
                + "&scope=" + java.net.URLEncoder.encode("https://www.googleapis.com/auth/drive", "UTF-8")
                + "&access_type=offline"
                + "&prompt=consent"
                + "&state=" + folderId; // pass folder_id through state
    }

    public Map<String, String> exchangeCodeForTokens(String code) throws Exception {
        InputStream in = GoogleDriveService.class.getResourceAsStream("/oauth_client.json");
        if (in == null)
            throw new RuntimeException("oauth_client.json not found!");
        String json = new String(in.readAllBytes());

        com.google.gson.JsonObject root = com.google.gson.JsonParser.parseString(json).getAsJsonObject();
        com.google.gson.JsonObject web = root.getAsJsonObject("web");
        String clientId = web.get("client_id").getAsString();
        String clientSecret = web.get("client_secret").getAsString();
        String tokenUri = web.get("client_id").equals(clientId) ? web.get("token_uri").getAsString() : "https://oauth2.googleapis.com/token";

        String redirectUri = (backendUrl != null && !backendUrl.isBlank()) 
            ? backendUrl + "/api/library/oauth/callback"
            : web.getAsJsonArray("redirect_uris").get(0).getAsString();

        String body = "code=" + code
                + "&client_id=" + clientId
                + "&client_secret=" + clientSecret
                + "&redirect_uri=" + java.net.URLEncoder.encode(redirectUri, "UTF-8")
                + "&grant_type=authorization_code";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(tokenUri))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new RuntimeException("Code exchange failed: " + response.body());
        }

        com.google.gson.JsonObject tokenResponse = com.google.gson.JsonParser
                .parseString(response.body()).getAsJsonObject();

        String refreshToken = tokenResponse.has("refresh_token")
                ? tokenResponse.get("refresh_token").getAsString()
                : null;
        String accessToken = tokenResponse.get("access_token").getAsString();

        // Get user email using the access token
        HttpRequest emailReq = HttpRequest.newBuilder()
                .uri(URI.create("https://www.googleapis.com/oauth2/v2/userinfo"))
                .header("Authorization", "Bearer " + accessToken)
                .GET().build();
        HttpResponse<String> emailRes = client.send(emailReq, HttpResponse.BodyHandlers.ofString());
        String email = "unknown";
        if (emailRes.statusCode() == 200) {
            com.google.gson.JsonObject userInfo = com.google.gson.JsonParser
                    .parseString(emailRes.body()).getAsJsonObject();
            if (userInfo.has("email")) {
                email = userInfo.get("email").getAsString();
            }
        }

        return Map.of(
                "refresh_token", refreshToken != null ? refreshToken : "",
                "access_token", accessToken,
                "email", email);
    }
}
