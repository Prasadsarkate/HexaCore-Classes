package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "student_stats")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class StudentStats {

    @Id
    @Column(name = "user_id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String userId;

    @Column(name = "enrolled_courses")
    private Integer enrolledCourses = 0;

    @Column(name = "completed_lessons")
    private Integer completedLessons = 0;

    @Column(name = "avg_test_score")
    private Double avgTestScore = 0.0;

    @Column(name = "active_streak")
    private Integer activeStreak = 1;

    @Column(name = "total_watch_time")
    private Integer totalWatchTime = 0;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;
}
