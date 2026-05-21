package com.hexacore.backend.service;

import com.hexacore.backend.entity.RecentActivity;
import com.hexacore.backend.repository.RecentActivityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecentActivityService {
    private final RecentActivityRepository recentActivityRepository;

    public List<RecentActivity> getRecentActivity(String userId) {
        return recentActivityRepository.findTop10ByUserIdOrderByTimestampDesc(userId);
    }

    public void logActivity(String userId, String type, String title, String description) {
        RecentActivity activity = new RecentActivity();
        activity.setUserId(userId);
        activity.setActivityType(type);
        activity.setActivityTitle(title);
        activity.setActivityDescription(description);
        recentActivityRepository.save(activity);
    }
}
