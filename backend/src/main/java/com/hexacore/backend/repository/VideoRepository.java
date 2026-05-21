package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoRepository extends JpaRepository<Video, String> {
    List<Video> findByPlaylistIdOrderByOrderIndexAsc(String playlistId);

    List<Video> findBySubjectIdOrderByOrderIndexAsc(String subjectId);

    List<Video> findByIsFeaturedTrueOrderByCreatedAtDesc();

    // Content isolation: fetch only videos uploaded by a specific admin
    @org.springframework.data.jpa.repository.Query("SELECT v FROM Video v WHERE v.uploadedBy.id = :userId")
    List<Video> findByUploadedById(@org.springframework.data.repository.query.Param("userId") String userId);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Video v WHERE v.playlist.id = :playlistId")
    void deleteByPlaylistId(@org.springframework.data.repository.query.Param("playlistId") String playlistId);
}
