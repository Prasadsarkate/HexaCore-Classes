package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.repository.DoubtRepository;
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
@RequestMapping("/api/community_stats")

@RequiredArgsConstructor
public class CommunityStatsController {

        private final DoubtRepository doubtRepository;
        private final com.hexacore.backend.repository.AnswerRepository answerRepository;

        @GetMapping
        public ResponseEntity<Map<String, Object>> getCommunityStats() {
                Map<String, Object> response = new HashMap<>();

                // 1. Calculate Channel Usage counts
                List<Doubt> allDoubts = doubtRepository.findAll();
                Map<String, Long> channels = allDoubts.stream()
                                .filter(d -> d.getChannel() != null)
                                .collect(Collectors.groupingBy(Doubt::getChannel, Collectors.counting()));
                response.put("channels", channels);

                // 2. Calculate dynamic 'Contributors' points (Leaderboard) based on Doubts and
                // Answers
                List<com.hexacore.backend.entity.Answer> allAnswers = answerRepository.findAll();
                Map<String, Long> userPoints = new HashMap<>();
                Map<String, com.hexacore.backend.entity.User> userMap = new HashMap<>();

                allDoubts.stream()
                                .filter(d -> d.getStudent() != null)
                                .forEach(d -> {
                                        long pts = 5;
                                        if (d.getType() != null && d.getType() == Doubt.PostType.poll) {
                                                pts = 2;
                                        } else if (d.getCodeSnippet() != null && !d.getCodeSnippet().trim().isEmpty()) {
                                                pts = 3;
                                        } else if (d.getImageUrl() != null && !d.getImageUrl().trim().isEmpty()) {
                                                pts = 4;
                                        }
                                        com.hexacore.backend.entity.User u = d.getStudent();
                                        userMap.put(u.getId(), u);
                                        userPoints.put(u.getId(), userPoints.getOrDefault(u.getId(), 0L) + pts);
                                });

                allAnswers.stream()
                                .filter(a -> a.getAdmin() != null)
                                .forEach(a -> {
                                        com.hexacore.backend.entity.User u = a.getAdmin();
                                        userMap.put(u.getId(), u);
                                        userPoints.put(u.getId(), userPoints.getOrDefault(u.getId(), 0L) + 1L);
                                });

                List<Map.Entry<String, Long>> sortedEntries = userPoints.entrySet()
                                .stream()
                                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                                .limit(3)
                                .collect(Collectors.toList());

                List<Map<String, Object>> contributors = new java.util.ArrayList<>();
                for (int i = 0; i < sortedEntries.size(); i++) {
                        Map.Entry<String, Long> entry = sortedEntries.get(i);
                        com.hexacore.backend.entity.User u = userMap.get(entry.getKey());
                        long points = entry.getValue();

                        String badge = "🌟";
                        if (i == 0)
                                badge = "🥇";
                        else if (i == 1)
                                badge = "🥈";
                        else if (i == 2)
                                badge = "🥉";

                        Map<String, Object> map = new HashMap<>();
                        map.put("id", u.getId());
                        map.put("username", u.getUsername() != null ? u.getUsername()
                                        : (u.getFullName() != null ? u.getFullName() : "Unknown"));
                        map.put("avatar_url", u.getAvatarUrl());
                        map.put("badge", badge);
                        map.put("points", points);
                        contributors.add(map);
                }

                response.put("contributors", contributors);

                return ResponseEntity.ok(response);
        }
}
