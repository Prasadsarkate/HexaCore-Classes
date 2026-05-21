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
@Table(name = "email_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmailLog {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @JsonProperty("user_id")
    @Column(name = "user_id", columnDefinition = "CHAR(36)")
    private String userId;

    @JsonProperty("email_to")
    @Column(name = "email_to", nullable = false)
    private String emailTo;

    @Column(nullable = false)
    private String subject;

    @JsonProperty("body_preview")
    @Column(name = "body_preview", columnDefinition = "TEXT")
    private String bodyPreview;

    @Enumerated(EnumType.STRING)
    @Column(name = "email_type", columnDefinition = "ENUM('OTP', 'OFFER_LETTER', 'CERTIFICATE', 'CUSTOM', 'BULK', 'REMINDER') DEFAULT 'CUSTOM'")
    private EmailType emailType = EmailType.CUSTOM;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('SENT', 'FAILED', 'PENDING') DEFAULT 'PENDING'")
    private EmailStatus status = EmailStatus.PENDING;

    @JsonProperty("sent_by")
    @Column(name = "sent_by", columnDefinition = "CHAR(36)")
    private String sentBy;

    @JsonProperty("error_message")
    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @CreationTimestamp
    @JsonProperty("sent_at")
    @Column(name = "sent_at", updatable = false)
    private LocalDateTime sentAt;

    public enum EmailType {
        OTP, OFFER_LETTER, CERTIFICATE, CUSTOM, BULK, REMINDER
    }

    public enum EmailStatus {
        SENT, FAILED, PENDING
    }
}
