package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, String> {
    
    Optional<Certificate> findByCertificateNo(String certificateNo);
    
    List<Certificate> findByUserId(String userId);

    boolean existsByUserIdAndPlaylistId(String userId, String playlistId);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteByPlaylistId(String playlistId);
}
