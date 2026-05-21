package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, String> {
    List<Bookmark> findByUserIdOrderByCreatedAtDesc(String userId);

    Optional<Bookmark> findByUserIdAndVideoId(String userId, String videoId);

    Optional<Bookmark> findByUserIdAndPdfId(String userId, String pdfId);

    Optional<Bookmark> findByUserIdAndPlaylistId(String userId, String playlistId);

    boolean existsByUserIdAndVideoId(String userId, String videoId);

    boolean existsByUserIdAndPdfId(String userId, String pdfId);

    boolean existsByUserIdAndPlaylistId(String userId, String playlistId);

    long countByPlaylistId(String playlistId);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteByPlaylistId(String playlistId);
}
