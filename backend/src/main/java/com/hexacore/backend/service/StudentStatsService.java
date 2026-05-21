package com.hexacore.backend.service;

import com.hexacore.backend.entity.StudentStats;
import com.hexacore.backend.repository.StudentStatsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StudentStatsService {
    private final StudentStatsRepository studentStatsRepository;

    public StudentStats getStudentStats(String userId) {
        return studentStatsRepository.findById(userId).orElseGet(() -> {
            StudentStats defaultStats = new StudentStats();
            defaultStats.setUserId(userId);
            defaultStats.setEnrolledCourses(0);
            defaultStats.setCompletedLessons(0);
            defaultStats.setAvgTestScore(0.0);
            defaultStats.setActiveStreak(0);
            defaultStats.setTotalWatchTime(0);
            return defaultStats;
        });
    }
}
