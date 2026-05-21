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
@Table(name = "pdfs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Pdf {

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

    @Column(name = "category")
    private String category;

    @com.fasterxml.jackson.annotation.JsonProperty("thumbnail_url")
    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("pdf_url")
    @Column(name = "pdf_url", nullable = false, columnDefinition = "TEXT")
    private String pdfUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("download_url")
    @Column(name = "download_url", nullable = false, columnDefinition = "TEXT")
    private String downloadUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("page_count")
    @Column(name = "page_count")
    private Integer pageCount;

    @com.fasterxml.jackson.annotation.JsonProperty("order_index")
    @Column(name = "order_index")
    private Integer orderIndex = 0;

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
}
