package com.hexacore.backend.controller;

import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")

@RequiredArgsConstructor
public class PublicController {

    private final UserRepository userRepository;
    private final PlaylistRepository playlistRepository;

    @GetMapping("/platform_stats")
    public ResponseEntity<Map<String, Object>> getPlatformStats() {
        long totalUsers = userRepository.count();
        long totalCourses = playlistRepository.count();

        // Get up to 5 users with avatars
        List<Map<String, String>> avatars = userRepository.findAll().stream()
                .filter(u -> u.getAvatarUrl() != null && !u.getAvatarUrl().isEmpty())
                .limit(5)
                .map(u -> {
                    Map<String, String> avatarMap = new HashMap<>();
                    avatarMap.put("url", u.getAvatarUrl());
                    avatarMap.put("name", u.getFullName() != null ? u.getFullName() : u.getUsername());
                    return avatarMap;
                })
                .collect(Collectors.toList());

        // If not enough real avatars, we'll let frontend handle fallbacks or add some
        // here
        // For now, let's just return what we have

        Map<String, Object> response = new HashMap<>();
        response.put("total_users", totalUsers);
        response.put("total_courses", totalCourses);
        response.put("avatars", avatars);

        return ResponseEntity.ok(response);
    }
}
