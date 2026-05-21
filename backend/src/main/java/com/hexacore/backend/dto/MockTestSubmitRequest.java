package com.hexacore.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MockTestSubmitRequest {
    @JsonProperty("test_id")
    private String testId;
    
    private Integer score;
    
    @JsonProperty("total_questions")
    private Integer totalQuestions;
    
    @JsonProperty("correct_answers")
    private Integer correctAnswers;
}
