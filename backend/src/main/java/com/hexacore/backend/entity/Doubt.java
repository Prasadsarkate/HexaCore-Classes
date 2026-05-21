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
@Table(name = "doubts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Doubt {

    @Id
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id")
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({ "hibernateLazyInitializer", "handler",
            "hibernate_lazy_initializer", "passwordHash" })
    private User student;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String question;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('pending', 'answered') DEFAULT 'pending'")
    private Status status = Status.pending;

    @Column(length = 50)
    private String channel = "general";

    @Column(name = "upvotes_count")
    private Integer upvotesCount = 0;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('post', 'poll', 'code') DEFAULT 'post'")
    private PostType type = PostType.post;

    @Column(name = "code_snippet", columnDefinition = "TEXT")
    private String codeSnippet;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "doubt", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("doubt")
    private java.util.List<Answer> answers;

    @OneToMany(mappedBy = "doubt", cascade = CascadeType.ALL, orphanRemoval = true)
    @com.fasterxml.jackson.annotation.JsonManagedReference
    private java.util.List<PollOption> pollOptions;

    @OneToMany(mappedBy = "doubt", cascade = CascadeType.ALL, orphanRemoval = true)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private java.util.List<PollVote> pollVotes;

    @Transient
    private String userVote;

    public enum Status {
        pending, answered
    }

    public enum PostType {
        post, poll, code
    }
}
