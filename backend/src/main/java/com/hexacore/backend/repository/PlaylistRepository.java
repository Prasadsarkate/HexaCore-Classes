package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Playlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlaylistRepository extends JpaRepository<Playlist, String> {
    List<Playlist> findBySubjectIdOrderByOrderIndexAsc(String subjectId);

    List<Playlist> findByIsActiveTrueOrderByOrderIndexAsc();

    List<Playlist> findByOwner_IdOrderByOrderIndexAsc(String ownerUserId);
}
