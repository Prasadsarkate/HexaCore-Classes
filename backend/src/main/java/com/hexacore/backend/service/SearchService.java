package com.hexacore.backend.service;

import com.hexacore.backend.dto.SearchResponseDto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SearchService {
    private final EntityManager entityManager;

    @SuppressWarnings("unchecked")
    public SearchResponseDto search(String q) {
        SearchResponseDto response = new SearchResponseDto();

        if (q == null || q.trim().length() < 2) {
            response.setVideos(new ArrayList<>());
            response.setPlaylists(new ArrayList<>());
            response.setPdfs(new ArrayList<>());
            return response;
        }

        String searchTerm = "%" + (q.length() > 100 ? q.substring(0, 100) : q) + "%";

        // Query Videos
        String videoSql = "SELECT id, title, description, thumbnail_url, duration, playlist_id " +
                "FROM videos WHERE title LIKE :q OR description LIKE :q2 LIMIT 10";
        Query videoQuery = entityManager.createNativeQuery(videoSql);
        videoQuery.setParameter("q", searchTerm);
        videoQuery.setParameter("q2", searchTerm);
        List<Object[]> sqlVideos = videoQuery.getResultList();

        List<Map<String, Object>> videos = new ArrayList<>();
        for (Object[] row : sqlVideos) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", row[0]);
            map.put("title", row[1]);
            map.put("description", row[2]);
            map.put("thumbnail_url", row[3]);
            map.put("duration", row[4]);
            map.put("playlist_id", row[5]);
            videos.add(map);
        }
        response.setVideos(videos);

        // Query Playlists
        String playlistSql = "SELECT id, title, description, thumbnail_url, subject_id, video_count, total_duration " +
                "FROM playlists WHERE title LIKE :q OR description LIKE :q2 LIMIT 5";
        Query playlistQuery = entityManager.createNativeQuery(playlistSql);
        playlistQuery.setParameter("q", searchTerm);
        playlistQuery.setParameter("q2", searchTerm);
        List<Object[]> sqlPlaylists = playlistQuery.getResultList();

        List<Map<String, Object>> playlists = new ArrayList<>();
        for (Object[] row : sqlPlaylists) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", row[0]);
            map.put("title", row[1]);
            map.put("description", row[2]);
            map.put("thumbnail_url", row[3]);
            map.put("subject_id", row[4]);
            map.put("video_count", row[5]);
            map.put("total_duration", row[6]);
            playlists.add(map);
        }
        response.setPlaylists(playlists);

        // Query PDFs
        String pdfSql = "SELECT id, title, description, thumbnail_url, pdf_url " +
                "FROM pdfs WHERE title LIKE :q LIMIT 5";
        Query pdfQuery = entityManager.createNativeQuery(pdfSql);
        pdfQuery.setParameter("q", searchTerm);
        List<Object[]> sqlPdfs = pdfQuery.getResultList();

        List<Map<String, Object>> pdfs = new ArrayList<>();
        for (Object[] row : sqlPdfs) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", row[0]);
            map.put("title", row[1]);
            map.put("description", row[2]);
            map.put("thumbnail_url", row[3]);
            map.put("pdf_url", row[4]);
            pdfs.add(map);
        }
        response.setPdfs(pdfs);

        return response;
    }
}
