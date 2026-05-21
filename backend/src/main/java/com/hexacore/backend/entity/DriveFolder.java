package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "drive_folders")
@Data
public class DriveFolder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "folder_id", nullable = false, unique = true)
    private String folderId;

    @Column(name = "email_owner")
    private String emailOwner;

    @Column(name = "refresh_token", columnDefinition = "TEXT")
    private String refreshToken;

    @Column(name = "is_active", nullable = false)
    private Boolean active = true;

    @Column(name = "is_full", nullable = false)
    private Boolean storageFull = false;

    @Column(name = "storage_used_bytes")
    private Long storageUsedBytes = 0L;

    @Column(name = "storage_limit_bytes")
    private Long storageLimitBytes = 16106127360L; // 15 GB default

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "last_used_at")
    private LocalDateTime lastUsedAt;
}
