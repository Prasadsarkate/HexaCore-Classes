package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Task {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @JsonProperty("user_id")
    @Column(name = "user_id", nullable = false, columnDefinition = "CHAR(36)")
    private String userId;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "task_type", columnDefinition = "ENUM('COURSE_TASK', 'PROJECT', 'INTERNSHIP_TASK', 'ASSIGNMENT') DEFAULT 'ASSIGNMENT'")
    private TaskType taskType = TaskType.ASSIGNMENT;

    @JsonProperty("related_entity_type")
    @Column(name = "related_entity_type", length = 50)
    private String relatedEntityType; // COURSE, INTERNSHIP, etc.

    @JsonProperty("related_entity_id")
    @Column(name = "related_entity_id", columnDefinition = "CHAR(36)")
    private String relatedEntityId;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('PENDING', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'REVIEWED') DEFAULT 'PENDING'")
    private TaskStatus status = TaskStatus.PENDING;

    @JsonProperty("due_date")
    @Column(name = "due_date")
    private LocalDate dueDate;

    @JsonProperty("submitted_at")
    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @JsonProperty("submission_url")
    @Column(name = "submission_url", columnDefinition = "TEXT")
    private String submissionUrl;

    @JsonProperty("submission_text")
    @Column(name = "submission_text", columnDefinition = "TEXT")
    private String submissionText;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @JsonProperty("assigned_by")
    @Column(name = "assigned_by", columnDefinition = "CHAR(36)")
    private String assignedBy;

    @Column
    private Integer score;

    @JsonProperty("max_score")
    @Column(name = "max_score")
    private Integer maxScore;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @JsonProperty("updated_at")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    public enum TaskType {
        COURSE_TASK, PROJECT, INTERNSHIP_TASK, ASSIGNMENT
    }

    public enum TaskStatus {
        PENDING, IN_PROGRESS, SUBMITTED, COMPLETED, REVIEWED
    }
}
