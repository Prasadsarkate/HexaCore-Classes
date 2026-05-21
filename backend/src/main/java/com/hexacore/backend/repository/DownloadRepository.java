package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Download;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DownloadRepository extends JpaRepository<Download, String> {
    List<Download> findByUserIdOrderByDownloadedAtDesc(String userId);

    boolean existsByUserIdAndPdfId(String userId, String pdfId);
}
