package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "videos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Video {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "playlist_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler",
            "hibernate_lazy_initializer" })
    private Playlist playlist;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler",
            "hibernate_lazy_initializer" })
    private Subject subject;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @com.fasterxml.jackson.annotation.JsonProperty("thumbnail_url")
    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("video_url")
    @Column(name = "video_url", nullable = false, columnDefinition = "TEXT")
    private String videoUrl;

    @Column
    private Integer duration = 0;

    @com.fasterxml.jackson.annotation.JsonProperty("is_featured")
    @Column(name = "is_featured")
    private Boolean isFeatured = false;

    @com.fasterxml.jackson.annotation.JsonProperty("order_index")
    @Column(name = "order_index")
    private Integer orderIndex = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler",
            "hibernate_lazy_initializer" })
    private User uploadedBy;

    @com.fasterxml.jackson.annotation.JsonProperty("s3_object_key")
    @Column(name = "s3_object_key", columnDefinition = "TEXT")
    private String s3ObjectKey;

    @com.fasterxml.jackson.annotation.JsonProperty("hosting_type")
    @Enumerated(EnumType.STRING)
    @Column(name = "hosting_type", columnDefinition = "ENUM('youtube', 'drive', 's3') DEFAULT 'youtube'")
    private HostingType hostingType = HostingType.youtube;

    @com.fasterxml.jackson.annotation.JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Transient
    @com.fasterxml.jackson.annotation.JsonProperty("playlist_id")
    public String getRelatedPlaylistId() {
        return this.playlist != null ? this.playlist.getId() : null;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("playlist_id")
    public void setRelatedPlaylistId(String playlistId) {
        if (playlistId != null) {
            Playlist p = new Playlist();
            p.setId(playlistId);
            this.playlist = p;
        }
    }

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
    @com.fasterxml.jackson.annotation.JsonProperty("uploaded_by_id")
    public String getUploadedById() {
        return this.uploadedBy != null ? this.uploadedBy.getId() : null;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("uploaded_by_id")
    public void setUploadedById(String userId) {
        if (userId != null) {
            User u = new User();
            u.setId(userId);
            this.uploadedBy = u;
        }
    }

    public enum HostingType {
        youtube, drive, s3
    }
}
