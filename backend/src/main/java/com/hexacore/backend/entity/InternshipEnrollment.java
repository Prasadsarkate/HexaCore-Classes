package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "internship_enrollments", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "internship_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InternshipEnrollment {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @JsonProperty("user_id")
    @Column(name = "user_id", nullable = false, columnDefinition = "CHAR(36)")
    private String userId;

    @JsonProperty("internship_id")
    @Column(name = "internship_id", nullable = false, columnDefinition = "CHAR(36)")
    private String internshipId;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED') DEFAULT 'ENROLLED'")
    private EnrollmentStatus status = EnrollmentStatus.ENROLLED;

    @JsonProperty("progress_percentage")
    @Column(name = "progress_percentage")
    private Double progressPercentage = 0.0;

    @JsonProperty("offer_letter_sent")
    @Column(name = "offer_letter_sent")
    private Boolean offerLetterSent = false;

    @JsonProperty("certificate_issued")
    @Column(name = "certificate_issued")
    private Boolean certificateIssued = false;

    @JsonProperty("feedback")
    @Column(columnDefinition = "TEXT")
    private String feedback;

    @CreationTimestamp
    @JsonProperty("enrolled_at")
    @Column(name = "enrolled_at", updatable = false)
    private LocalDateTime enrolledAt;

    @JsonProperty("completed_at")
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "internship_id", insertable = false, updatable = false)
    private Internship internship;

    public enum EnrollmentStatus {
        ENROLLED, IN_PROGRESS, COMPLETED, DROPPED
    }
}
