package com.hexacore.backend.service;

import com.hexacore.backend.entity.UserProgress;


public interface UserProgressService {
    UserProgress getOrCreateUserProgress(String userId);

    UserProgress updateUserProgress(String userId, int completedVideos, int totalWatchTime, int progressPercentage);
}
