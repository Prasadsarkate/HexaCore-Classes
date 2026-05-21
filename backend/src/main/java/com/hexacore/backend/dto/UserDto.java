package com.hexacore.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserDto {
    private String id;
    private String email;
    private String username;

    @com.fasterxml.jackson.annotation.JsonProperty("full_name")
    private String fullName;

    private String role;

    @com.fasterxml.jackson.annotation.JsonProperty("avatar_url")
    private String avatarUrl;

    private String phone;
    private String bio;

    @com.fasterxml.jackson.annotation.JsonProperty("date_of_birth")
    private String dateOfBirth;

    @com.fasterxml.jackson.annotation.JsonProperty("facebook_url")
    private String facebookUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("twitter_url")
    private String twitterUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("linkedin_url")
    private String linkedinUrl;

    @com.fasterxml.jackson.annotation.JsonProperty("instagram_url")
    private String instagramUrl;
}
