package com.hexacore.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "playlists")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Playlist {

    /** Free = typically YouTube-backed; Paid = premium content (e.g. Drive-hosted video URLs). */
    public enum CourseType {
        free, paid
    }

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler",
            "hibernate_lazy_initializer" })
    private Subject subject;

    /** Instructor/admin who owns this playlist. Null = legacy / platform-only (Super Admin manages). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_user_id")
    @JsonIgnore
    private User owner;

    @com.fasterxml.jackson.annotation.JsonProperty("course_type")
    @Enumerated(EnumType.STRING)
    @Column(name = "course_type", columnDefinition = "VARCHAR(16) DEFAULT 'free'")
    private CourseType courseType = CourseType.free;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @com.fasterxml.jackson.annotation.JsonProperty("thumbnail_url")
    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("video_count")
    @Column(name = "video_count")
    private Integer videoCount = 0;

    @com.fasterxml.jackson.annotation.JsonProperty("total_duration")
    @Column(name = "total_duration")
    private Integer totalDuration = 0;

    @Column
    private Double rating = 4.8;

    @com.fasterxml.jackson.annotation.JsonProperty("ratings_count")
    @Column(name = "ratings_count")
    private Integer ratingsCount = 0;

    @com.fasterxml.jackson.annotation.JsonProperty("enrolled_count")
    @Column(name = "enrolled_count")
    private Integer enrolledCount = 0;

    @Column(length = 100)
    private String language = "Hindi & English";

    @Column(length = 100)
    private String author = "HexaCore Experts";

    @Column
    private Double price = 0.0;

    @com.fasterxml.jackson.annotation.JsonProperty("order_index")
    @Column(name = "order_index")
    private Integer orderIndex = 0;

    @com.fasterxml.jackson.annotation.JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    @com.fasterxml.jackson.annotation.JsonProperty("linked_internship_id")
    @Column(name = "linked_internship_id", columnDefinition = "CHAR(36)")
    private String linkedInternshipId;

    @com.fasterxml.jackson.annotation.JsonProperty("combo_price")
    @Column(name = "combo_price")
    private Double comboPrice = 0.0;

    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    @Column(name = "has_certificate", columnDefinition = "BOOLEAN DEFAULT TRUE")
    private Boolean hasCertificate = Boolean.TRUE;

    /** Safe for business rules — treats null as false. */
    public boolean isHasCertificate() {
        return Boolean.TRUE.equals(hasCertificate);
    }

    @com.fasterxml.jackson.annotation.JsonProperty("has_certificate")
    public Boolean getHasCertificate() {
        return hasCertificate;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("has_certificate")
    public void setHasCertificate(Boolean hasCertificate) {
        this.hasCertificate = hasCertificate;
    }

    // ── Course Locking (Super Admin only) ──────────────────────────

    @com.fasterxml.jackson.annotation.JsonProperty("is_locked")
    @Column(name = "is_locked", columnDefinition = "BOOLEAN DEFAULT FALSE")
    private Boolean isLocked = false;

    @com.fasterxml.jackson.annotation.JsonProperty("locked_by")
    @Column(name = "locked_by", columnDefinition = "CHAR(36)")
    private String lockedBy;

    @com.fasterxml.jackson.annotation.JsonProperty("locked_at")
    @Column(name = "locked_at")
    private LocalDateTime lockedAt;

    @com.fasterxml.jackson.annotation.JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @com.fasterxml.jackson.annotation.JsonProperty("updated_at")
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Transient
    @com.fasterxml.jackson.annotation.JsonProperty("subject_id")
    public String getRelatedSubjectId() {
        return this.subject != null ? this.subject.getId() : null;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("subject_id")
    public void setRelatedSubjectId(String subjectId) {
        if (subjectId != null) {
            Subject s = new Subject();
            s.setId(subjectId);
            this.subject = s;
        }
    }

    @Transient
    @com.fasterxml.jackson.annotation.JsonProperty("owner_user_id")
    public String getOwnerUserId() {
        return this.owner != null ? this.owner.getId() : null;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("owner_user_id")
    public void setOwnerUserId(String userId) {
        if (userId != null) {
            User u = new User();
            u.setId(userId);
            this.owner = u;
        } else {
            this.owner = null;
        }
    }
}
