package com.hexacore.backend.dto;

import lombok.Data;

@Data
public class LeaderboardEntryDto {
    @com.fasterxml.jackson.annotation.JsonProperty("user_id")
    private String userId;

    @com.fasterxml.jackson.annotation.JsonProperty("username")
    private String username;

    @com.fasterxml.jackson.annotation.JsonProperty("full_name")
    private String fullName;

    @com.fasterxml.jackson.annotation.JsonProperty("avatar_url")
    private String avatarUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("score")
    private Double score;

    @com.fasterxml.jackson.annotation.JsonProperty("courses_completed")
    private Integer coursesCompleted;

    @com.fasterxml.jackson.annotation.JsonProperty("doubts_solved")
    private Integer doubtsSolved;

    @com.fasterxml.jackson.annotation.JsonProperty("lessons_completed")
    private Integer lessonsCompleted;

    @com.fasterxml.jackson.annotation.JsonProperty("rank")
    private Integer rank;
}
