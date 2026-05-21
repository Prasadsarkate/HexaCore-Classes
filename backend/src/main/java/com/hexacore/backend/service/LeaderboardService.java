package com.hexacore.backend.service;

import com.hexacore.backend.dto.LeaderboardEntryDto;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaderboardService {
    private final EntityManager entityManager;

    @SuppressWarnings("unchecked")
    public List<LeaderboardEntryDto> getLeaderboard(String period) {
        String periodCondition = "";
        if ("daily".equalsIgnoreCase(period)) {
            periodCondition = "AND d.created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)";
        } else if ("weekly".equalsIgnoreCase(period)) {
            periodCondition = "AND d.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
        }

        String sql = "SELECT " +
                "u.id as user_id, " +
                "u.username, " +
                "u.full_name, " +
                "u.avatar_url, " +
                "(COALESCE(s.avg_test_score, 0) + COALESCE(dc.doubts_points, 0) + COALESCE(ac.answers_count, 0) + (COALESCE(s.completed_lessons, 0) * 30)) as score, "
                +
                "COALESCE(s.enrolled_courses, 0) as courses_completed, " +
                "(COALESCE(dc.doubts_count, 0) + COALESCE(ac.answers_count, 0)) as doubts_solved, " +
                "COALESCE(s.completed_lessons, 0) as lessons_completed " +
                "FROM users u " +
                "LEFT JOIN student_stats s ON u.id = s.user_id " +
                "LEFT JOIN (" +
                "    SELECT d.student_id, COUNT(*) as doubts_count, " +
                "           SUM(CASE " +
                "                 WHEN d.type = 'poll' THEN 2 " +
                "                 WHEN d.code_snippet IS NOT NULL AND d.code_snippet != '' THEN 3 " +
                "                 WHEN d.image_url IS NOT NULL AND d.image_url != '' THEN 4 " +
                "                 ELSE 5 " +
                "               END) as doubts_points " +
                "    FROM doubts d " +
                "    WHERE 1=1 " + periodCondition + " " +
                "    GROUP BY d.student_id " +
                ") dc ON u.id = dc.student_id " +
                "LEFT JOIN (" +
                "    SELECT a.answered_by, COUNT(*) as answers_count " +
                "    FROM answers a " +
                "    WHERE 1=1 " + periodCondition.replace("d.created_at", "a.created_at") + " " +
                "    GROUP BY a.answered_by " +
                ") ac ON u.id = ac.answered_by " +
                "ORDER BY score DESC, lessons_completed DESC " +
                "LIMIT 50";

        Query query = entityManager.createNativeQuery(sql);
        List<Object[]> results = query.getResultList();

        List<LeaderboardEntryDto> leaderboard = new ArrayList<>();
        int rank = 1;
        for (Object[] row : results) {
            LeaderboardEntryDto dto = new LeaderboardEntryDto();
            dto.setUserId((String) row[0]);
            dto.setUsername((String) row[1]);
            dto.setFullName((String) row[2]);
            dto.setAvatarUrl((String) row[3]);
            dto.setScore(((Number) row[4]).doubleValue());
            dto.setCoursesCompleted(((Number) row[5]).intValue());
            dto.setDoubtsSolved(((Number) row[6]).intValue());
            dto.setLessonsCompleted(((Number) row[7]).intValue());
            dto.setRank(rank++);
            leaderboard.add(dto);
        }

        return leaderboard;
    }
}
