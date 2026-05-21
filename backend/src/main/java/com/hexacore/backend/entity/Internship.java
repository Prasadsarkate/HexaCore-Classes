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
@Table(name = "internships")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Internship {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @JsonProperty("duration_weeks")
    @Column(name = "duration_weeks")
    private Integer durationWeeks;

    @JsonProperty("start_date")
    @Column(name = "start_date")
    private LocalDate startDate;

    @JsonProperty("end_date")
    @Column(name = "end_date")
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CLOSED') DEFAULT 'OPEN'")
    private InternshipStatus status = InternshipStatus.OPEN;

    @JsonProperty("max_participants")
    @Column(name = "max_participants")
    private Integer maxParticipants;

    @JsonProperty("current_participants")
    @Column(name = "current_participants")
    private Integer currentParticipants = 0;

    @JsonProperty("thumbnail_url")
    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @JsonProperty("certificate_enabled")
    @Column(name = "certificate_enabled")
    private Boolean certificateEnabled = true;

    @JsonProperty("offer_letter_enabled")
    @Column(name = "offer_letter_enabled")
    private Boolean offerLetterEnabled = true;

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column
    private Double price = 0.0;

    @JsonProperty("created_by")
    @Column(name = "created_by", columnDefinition = "CHAR(36)")
    private String createdBy;

    @CreationTimestamp
    @JsonProperty("created_at")
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @JsonProperty("updated_at")
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum InternshipStatus {
        OPEN, IN_PROGRESS, COMPLETED, CLOSED
    }
}
