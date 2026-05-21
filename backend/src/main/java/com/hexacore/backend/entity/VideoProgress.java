package com.hexacore.backend.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "video_progress", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "video_id" }, name = "unique_user_video")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VideoProgress {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "hibernate_lazy_initializer", "passwordHash" })
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "video_id")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "hibernate_lazy_initializer" })
    private Video video;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "playlist_id")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "hibernate_lazy_initializer" })
    private Playlist playlist;

    private int watchedSeconds = 0;
    private Boolean completed = false;

    @Column(name = "watch_time")
    private Integer watchTime = 0;

    @Column(name = "last_watched_at")
    private LocalDateTime lastWatchedAt = LocalDateTime.now();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
