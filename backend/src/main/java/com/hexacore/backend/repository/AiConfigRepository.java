package com.hexacore.backend.repository;

import com.hexacore.backend.entity.AiConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiConfigRepository extends JpaRepository<AiConfig, String> {

    List<AiConfig> findByIsActiveTrue();

    List<AiConfig> findByIsActiveTrueOrderByLastUsedAtAsc();
}
