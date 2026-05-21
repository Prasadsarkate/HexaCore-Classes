package com.hexacore.backend.repository;

import com.hexacore.backend.entity.StudentStats;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentStatsRepository extends JpaRepository<StudentStats, String> {
}
