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
@Table(name = "answers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Answer {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doubt_id")
    @com.fasterxml.jackson.annotation.JsonBackReference
    private Doubt doubt;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "answered_by")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler", "hibernate_lazy_initializer", "passwordHash" })
    private User admin;

    @Column(name = "expert_name", nullable = false)
    private String expertName;

    @Column(name = "answer_text", nullable = false, columnDefinition = "TEXT")
    private String answerText;

    @Column(name = "is_expert")
    private Boolean isExpert = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
