package com.hexacore.backend.repository;

import com.hexacore.backend.entity.VideoProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VideoProgressRepository extends JpaRepository<VideoProgress, String> {
    Optional<VideoProgress> findByUserIdAndVideoId(String userId, String videoId);

    List<VideoProgress> findByUserIdAndPlaylistId(String userId, String playlistId);

    @org.springframework.data.jpa.repository.Query("SELECT vp FROM VideoProgress vp WHERE vp.user.id = :userId")
    List<VideoProgress> findByUserId(@org.springframework.data.repository.query.Param("userId") String userId);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM VideoProgress vp WHERE vp.playlist.id = :playlistId")
    void deleteByPlaylistId(@org.springframework.data.repository.query.Param("playlistId") String playlistId);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(DISTINCT vp.user.id) FROM VideoProgress vp WHERE vp.playlist.id = :playlistId")
    long countDistinctUsersByPlaylistId(@org.springframework.data.repository.query.Param("playlistId") String playlistId);
}
