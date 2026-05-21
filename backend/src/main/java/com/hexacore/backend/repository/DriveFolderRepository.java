package com.hexacore.backend.repository;

import com.hexacore.backend.entity.DriveFolder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DriveFolderRepository extends JpaRepository<DriveFolder, Long> {

    @Query(value = "SELECT * FROM drive_folders WHERE is_active = TRUE AND (is_full = FALSE OR is_full IS NULL) ORDER BY id ASC LIMIT 1", nativeQuery = true)
    Optional<DriveFolder> findFirstAvailableFolder();
}
