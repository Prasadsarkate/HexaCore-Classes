package com.hexacore.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @Column(unique = true, nullable = false)
    private String email;

    @JsonProperty("password_hash")
    @Column(name = "password_hash", nullable = true)
    private String passwordHash;

    @Column(nullable = false, length = 100)
    private String username;

    @JsonProperty("full_name")
    @Column(name = "full_name")
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('user', 'admin', 'ops_admin', 'super_admin') DEFAULT 'user'")
    private Role role = Role.user;

    @com.fasterxml.jackson.annotation.JsonProperty("avatar_url")
    @Column(name = "avatar_url", columnDefinition = "TEXT")
    private String avatarUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("phone")
    @Column(length = 20)
    private String phone;

    @com.fasterxml.jackson.annotation.JsonProperty("date_of_birth")
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @com.fasterxml.jackson.annotation.JsonProperty("bio")
    @Column(columnDefinition = "TEXT")
    private String bio;

    @com.fasterxml.jackson.annotation.JsonProperty("facebook_url")
    @Column(name = "facebook_url")
    private String facebookUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("twitter_url")
    @Column(name = "twitter_url")
    private String twitterUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("linkedin_url")
    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("instagram_url")
    @Column(name = "instagram_url")
    private String instagramUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("is_verified")
    @Column(name = "is_verified")
    private Boolean isVerified = false;

    @Column(name = "otp_code", length = 10)
    private String otpCode;

    @Column(name = "otp_expiry")
    private LocalDateTime otpExpiry;

    @com.fasterxml.jackson.annotation.JsonProperty("last_active_at")
    @Column(name = "last_active_at")
    private LocalDateTime lastActiveAt;

    @Column(name = "last_reminder_sent_at")
    private LocalDateTime lastReminderSentAt;

    @com.fasterxml.jackson.annotation.JsonProperty("department")
    @Column(length = 100)
    private String department;

    @com.fasterxml.jackson.annotation.JsonProperty("assigned_by")
    @Column(name = "assigned_by", columnDefinition = "CHAR(36)")
    private String assignedBy;

    @com.fasterxml.jackson.annotation.JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @com.fasterxml.jackson.annotation.JsonProperty("updated_at")
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Role {
        user, admin, ops_admin, super_admin
    }
}
