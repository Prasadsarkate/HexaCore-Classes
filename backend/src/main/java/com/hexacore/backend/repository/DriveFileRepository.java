package com.hexacore.backend.repository;

import com.hexacore.backend.entity.DriveFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface DriveFileRepository extends JpaRepository<DriveFile, Long> {
    Optional<DriveFile> findByGoogleFileId(String googleFileId);

    @Modifying
    @Transactional
    @Query("DELETE FROM DriveFile d WHERE d.driveFolder.id = :folderId")
    void deleteByDriveFolderId(@Param("folderId") Long folderId);
}
