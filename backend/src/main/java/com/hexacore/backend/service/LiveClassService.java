package com.hexacore.backend.service;

import com.hexacore.backend.entity.LiveClass;
import com.hexacore.backend.repository.LiveClassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LiveClassService {
    private final LiveClassRepository liveClassRepository;

    public List<LiveClass> getLiveClasses(String status) {
        if (status != null && !status.isEmpty()) {
            try {
                LiveClass.Status enumStatus = LiveClass.Status.valueOf(status.toLowerCase());
                return liveClassRepository.findByStatusOrderByScheduledAtAsc(enumStatus);
            } catch (IllegalArgumentException e) {
                // Return empty if invalid status
                return List.of();
            }
        }
        // Default: upcoming and live
        return liveClassRepository.findByStatusInOrderByScheduledAtAsc(
                Arrays.asList(LiveClass.Status.upcoming, LiveClass.Status.live));
    }

    public LiveClass createLiveClass(LiveClass liveClass) {
        return liveClassRepository.save(liveClass);
    }
}
