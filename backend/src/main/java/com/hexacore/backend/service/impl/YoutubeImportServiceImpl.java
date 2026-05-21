package com.hexacore.backend.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexacore.backend.dto.YoutubePlaylistImportRequest;
import com.hexacore.backend.dto.YoutubePlaylistImportResponse;
import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.Video;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.service.YoutubeImportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class YoutubeImportServiceImpl implements YoutubeImportService {

    private final VideoRepository videoRepository;
    private final PlaylistRepository playlistRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public YoutubePlaylistImportResponse importPlaylist(YoutubePlaylistImportRequest request) {
        String playlistId = extractPlaylistId(request.getPlaylist_url());
        List<String> errors = new ArrayList<>();

        if (playlistId == null) {
            errors.add("Invalid YouTube Playlist URL");
            return new YoutubePlaylistImportResponse(0, "Failed to parse playlist ID", errors);
        }

        Playlist localPlaylist = playlistRepository.findById(request.getPlaylist_id())
                .orElse(null);

        if (localPlaylist == null) {
            errors.add("Provided System Playlist ID not found.");
            return new YoutubePlaylistImportResponse(0, "Invalid internal Playlist ID", errors);
        }

        Playlist.CourseType ct = localPlaylist.getCourseType() != null ? localPlaylist.getCourseType()
                : Playlist.CourseType.free;
        if (ct == Playlist.CourseType.paid) {
            errors.add("YouTube bulk import is only available for free playlists. Use Drive-hosted videos for paid courses.");
            return new YoutubePlaylistImportResponse(0, "Import blocked for paid playlists", errors);
        }

        int importedCount = 0;
        String youtubeUrl = "https://www.youtube.com/playlist?list=" + playlistId;

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36");
            HttpEntity<String> entity = new HttpEntity<>("parameters", headers);

            ResponseEntity<String> response = restTemplate.exchange(youtubeUrl, HttpMethod.GET, entity, String.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                errors.add("Failed to fetch YouTube playlist page. HTTP Status: " + response.getStatusCode());
                return new YoutubePlaylistImportResponse(0, "Failed to fetch YouTube playlist page.", errors);
            }

            String html = response.getBody();
            
            // Extract ytInitialData JSON using Regex (matches the PHP preg_match)
            Pattern pattern = Pattern.compile("var ytInitialData = (\\{.*?\\});</script>");
            Matcher matcher = pattern.matcher(html);
            
            String jsonString = null;
            if (matcher.find()) {
                jsonString = matcher.group(1);
            } else {
                errors.add("Failed to parse YouTube playlist data. Make sure it is a public playlist.");
                return new YoutubePlaylistImportResponse(0, "Failed to parse YouTube data.", errors);
            }

            JsonNode rootNode = objectMapper.readTree(jsonString);

            List<JsonNode> videoNodes = new ArrayList<>();
            findPlaylistVideoRenderers(rootNode, videoNodes);

            if (videoNodes.isEmpty()) {
                errors.add("No videos found securely. Ensure playlist is public and contains videos.");
                return new YoutubePlaylistImportResponse(0, "No video items found", errors);
            }

            Integer currentMaxIdx = videoRepository.findByPlaylistIdOrderByOrderIndexAsc(localPlaylist.getId())
                    .stream()
                    .map(Video::getOrderIndex)
                    .max(Integer::compareTo)
                    .orElse(-1);

            for (JsonNode video : videoNodes) {
                String videoId = video.path("videoId").asText(null);
                if (videoId == null || videoId.isEmpty())
                    continue;

                String title = "Untitled Video";
                if (video.path("title").has("runs") && video.path("title").path("runs").isArray() && video.path("title").path("runs").size() > 0) {
                    title = video.path("title").path("runs").get(0).path("text").asText();
                } else if (video.path("title").has("simpleText")) {
                    title = video.path("title").path("simpleText").asText();
                }

                if (title.equals("[Private video]") || title.equals("[Deleted video]")) {
                    continue;
                }

                String thumbnailUrl = "https://img.youtube.com/vi/" + videoId + "/maxresdefault.jpg";
                String videoUrlStr = "https://www.youtube.com/watch?v=" + videoId;

                String lengthText = video.path("lengthText").path("simpleText").asText("0:00");
                String[] durationParts = lengthText.split(":");
                // Duration parsing matching the PHP array_reverse logic implicitly
                int durationSeconds = 0;

                try {
                    if (durationParts.length == 3) {
                        durationSeconds += Integer.parseInt(durationParts[0]) * 3600;
                        durationSeconds += Integer.parseInt(durationParts[1]) * 60;
                        durationSeconds += Integer.parseInt(durationParts[2]);
                    } else if (durationParts.length == 2) {
                        durationSeconds += Integer.parseInt(durationParts[0]) * 60;
                        durationSeconds += Integer.parseInt(durationParts[1]);
                    } else if (durationParts.length == 1) {
                         durationSeconds += Integer.parseInt(durationParts[0]);
                    }
                } catch (Exception ignored) {
                }

                int orderIndex = currentMaxIdx + importedCount + 1;

                try {
                    Video newVideo = new Video();
                    newVideo.setTitle(title);
                    newVideo.setDescription("Part of imported playlist"); // Matches PHP description
                    newVideo.setThumbnailUrl(thumbnailUrl);
                    newVideo.setVideoUrl(videoUrlStr);
                    newVideo.setDuration(durationSeconds);
                    newVideo.setIsFeatured(false);
                    newVideo.setOrderIndex(orderIndex);
                    newVideo.setPlaylist(localPlaylist);
                    newVideo.setSubject(localPlaylist.getSubject());
                    newVideo.setHostingType(Video.HostingType.youtube);

                    videoRepository.save(newVideo);
                    importedCount++;
                } catch (Exception e) {
                    errors.add("Failed to import video " + videoId + ": " + e.getMessage());
                }
            }
            
            // Update playlist video count (similar to PHP update query)
            if (importedCount > 0) {
                 localPlaylist.setVideoCount(localPlaylist.getVideoCount() + importedCount);
                 playlistRepository.save(localPlaylist);
            }

        } catch (Exception e) {
            errors.add("Exception occurred during import: " + e.getMessage());
            e.printStackTrace();
        }

        String message = importedCount > 0
                ? "Import completed successfully."
                : "No videos were imported.";

        return new YoutubePlaylistImportResponse(importedCount, message, errors);
    }

    private void findPlaylistVideoRenderers(JsonNode node, List<JsonNode> result) {
        if (node.isObject()) {
            if (node.has("playlistVideoRenderer")) {
                result.add(node.get("playlistVideoRenderer"));
            }
            node.fields().forEachRemaining(entry -> findPlaylistVideoRenderers(entry.getValue(), result));
        } else if (node.isArray()) {
            for (JsonNode child : node) {
                findPlaylistVideoRenderers(child, result);
            }
        }
    }

    private String extractPlaylistId(String url) {
        if (url == null || url.isEmpty())
            return null;

        Pattern pattern = Pattern.compile("[?&]list=([^#&?]+)");
        Matcher matcher = pattern.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }

        if (url.length() >= 13 && url.length() <= 34 && !url.contains("/")) {
            return url;
        }

        return null; // Ensure this is not empty or malformed
    }
}
