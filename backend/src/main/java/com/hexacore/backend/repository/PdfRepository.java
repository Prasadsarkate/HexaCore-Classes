package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Pdf;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PdfRepository extends JpaRepository<Pdf, String> {
    List<Pdf> findByPlaylistIdOrderByOrderIndexAsc(String playlistId);

    List<Pdf> findBySubjectIdOrderByOrderIndexAsc(String subjectId);

    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM Pdf p WHERE p.playlist.id = :playlistId")
    void deleteByPlaylistId(@org.springframework.data.repository.query.Param("playlistId") String playlistId);
}
