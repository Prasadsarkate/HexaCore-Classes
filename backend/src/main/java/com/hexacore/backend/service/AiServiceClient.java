package com.hexacore.backend.service;

public interface AiServiceClient {
    String generateContent(String prompt, String apiKey);

    boolean supports(String provider);
}
