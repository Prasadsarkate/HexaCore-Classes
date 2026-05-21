package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.User;
import com.hexacore.backend.entity.UserProgress;
import com.hexacore.backend.repository.UserProgressRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.UserProgressService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserProgressServiceImpl implements UserProgressService {

    private final UserProgressRepository userProgressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public UserProgress getOrCreateUserProgress(String userId) {
        return userProgressRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            UserProgress progress = new UserProgress();
            progress.setUser(user);
            return userProgressRepository.save(progress);
        });
    }

    @Override
    @Transactional
    public UserProgress updateUserProgress(String userId, int completedVideos, int totalWatchTime,
            int progressPercentage) {
        UserProgress progress = getOrCreateUserProgress(userId);
        progress.setCompletedVideos(completedVideos);
        progress.setTotalWatchTime(totalWatchTime);
        progress.setProgressPercentage(progressPercentage);
        return userProgressRepository.save(progress);
    }
}
