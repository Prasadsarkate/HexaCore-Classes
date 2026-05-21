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
@Table(name = "certificates", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "playlist_id", "certificate_type"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Certificate {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @Column(name = "user_id", nullable = false, columnDefinition = "CHAR(36)")
    private String userId;

    @Column(name = "playlist_id", columnDefinition = "CHAR(36)")
    private String playlistId;

    @Column(name = "certificate_no", unique = true, nullable = false, length = 50)
    private String certificateNo;

    @Column(nullable = false)
    private Double score; // Test Score %

    @Enumerated(EnumType.STRING)
    @Column(name = "certificate_type", columnDefinition = "ENUM('COURSE', 'INTERNSHIP', 'PROJECT') DEFAULT 'COURSE'")
    private CertificateType certificateType = CertificateType.COURSE;

    @Column(name = "pdf_url", columnDefinition = "TEXT")
    private String pdfUrl;

    @Column(name = "title")
    private String title; // For internship/project certificates

    @CreationTimestamp
    @Column(name = "issued_at", updatable = false)
    private LocalDateTime issuedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "playlist_id", insertable = false, updatable = false)
    private Playlist playlist;

    public enum CertificateType {
        COURSE, INTERNSHIP, PROJECT
    }
}
