package com.hexacore.backend.repository;

import com.hexacore.backend.entity.RecentActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecentActivityRepository extends JpaRepository<RecentActivity, String> {
    List<RecentActivity> findTop10ByUserIdOrderByTimestampDesc(String userId);
}
