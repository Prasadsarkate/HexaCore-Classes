package com.hexacore.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OpenRouterServiceClient implements AiServiceClient {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

    @Override
    public boolean supports(String provider) {
        return "OpenRouter".equalsIgnoreCase(provider);
    }

    @Override
    public String generateContent(String prompt, String apiKey) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            throw new RuntimeException("No active OpenRouter API Key found!");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey.trim());
        headers.set("HTTP-Referer", "http://localhost:3000"); // Optional but recommended by OpenRouter
        headers.set("X-Title", "HexaCore Classes");

        Map<String, Object> message = Map.of(
                "role", "user",
                "content", prompt);

        Map<String, Object> requestBody = Map.of(
                "model", "google/gemini-2.0-flash-001", // Default model for OpenRouter
                "messages", List.of(message));

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    OPENROUTER_URL,
                    org.springframework.http.HttpMethod.POST,
                    entity,
                    new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {
                    });

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> choice = choices.get(0);
                    @SuppressWarnings("unchecked")
                    Map<String, Object> choiceMessage = (Map<String, Object>) choice.get("message");
                    if (choiceMessage != null) {
                        return (String) choiceMessage.get("content");
                    }
                }
            }
            throw new RuntimeException(
                    "Failed to generate content from OpenRouter. Status: " + response.getStatusCode());
        } catch (Exception e) {
            throw new RuntimeException("OpenRouter API error: " + e.getMessage());
        }
    }
}
