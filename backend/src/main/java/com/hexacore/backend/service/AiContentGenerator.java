package com.hexacore.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexacore.backend.entity.AiConfig;
import com.hexacore.backend.repository.AiConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class AiContentGenerator {

    private final List<AiServiceClient> aiServiceClients;
    private final AiConfigRepository aiConfigRepository;
    private final ObjectMapper objectMapper;

    private String getGenerativeResponse(String prompt, AiConfig.TaskType taskType) {
        List<AiConfig> activeKeys = aiConfigRepository.findByIsActiveTrueOrderByLastUsedAtAsc();

        List<AiConfig> readyKeys;
        if (taskType == AiConfig.TaskType.BOTH) {
            readyKeys = activeKeys;
        } else {
            readyKeys = activeKeys.stream()
                    .filter(k -> k.getTaskType() == taskType || k.getTaskType() == AiConfig.TaskType.BOTH)
                    .toList();
        }

        if (readyKeys.isEmpty()) {
            throw new RuntimeException("No active AI configuration found for task: " + taskType);
        }

        Exception lastException = null;
        for (AiConfig config : readyKeys) {
            try {
                AiServiceClient client = aiServiceClients.stream()
                        .filter(c -> c.supports(config.getProvider()))
                        .findFirst()
                        .orElseThrow(() -> new RuntimeException("Unsupported AI provider: " + config.getProvider()));

                // Update last used timestamp before trying
                config.setLastUsedAt(java.time.LocalDateTime.now());
                aiConfigRepository.save(config);

                return client.generateContent(prompt, config.getApiKey());
            } catch (Exception e) {
                log.warn("AI generation failed for provider {} with key id {}: {}. Trying next key if available.",
                        config.getProvider(), config.getId(), e.getMessage());
                lastException = e;
            }
        }

        throw new RuntimeException("All available AI providers failed. Last error: "
                + (lastException != null ? lastException.getMessage() : "Unknown"));
    }

    public Map<String, Object> generateArticle(String category, String platformName, String instructions,
            String topic) {
        String effectivePlatform = (platformName == null || platformName.isBlank()) ? "HexaCore Classes" : platformName;
        String customPrompt = (instructions == null || instructions.isBlank()) ? ""
                : " ADDITIONAL INSTRUCTIONS: " + instructions;
        String topicPrompt = (topic == null || topic.isBlank()) ? ""
                : " SPECIFIC TOPIC: " + topic + ". ";

        String prompt = "Generate a high-quality educational article for a platform called " + effectivePlatform + ". "
                + topicPrompt
                + "Category: " + category + ". " +
                "The article must be written in Markdown format with clear headings (##), bold text, and bullet points. " +
                "Return a JSON object with strictly these fields: " +
                "\"title\": (string), \"read_time\": (string like '5 min read'), \"tags\": (string, comma separated), \"thumbnail_keyword\": (string, a single descriptive keyword for a high-quality image search), \"content\": (string, the full markdown article). "
                + customPrompt + ". "
                + "IMPORTANT: Return ONLY the JSON object. Do not include any text before or after its curly braces. "
                + "The 'content' field should be a simple string containing the entire markdown text of the article.";

        String aiResponse = getGenerativeResponse(prompt, AiConfig.TaskType.ARTICLE);
        Map<String, Object> data = parseJsonResponse(aiResponse);

        if (data != null) {
            // Use keyword for relevant images via LoremFlickr
            String keyword = (String) data.get("thumbnail_keyword");
            if (keyword == null || keyword.isBlank()) {
                keyword = category;
            }
            // Add category to keyword for better precision (e.g., "coding,java")
            String searchTerms = (keyword + "," + category).toLowerCase().replaceAll("[^a-z,]", "");
            data.put("thumbnail_url", "https://loremflickr.com/1280/800/" + searchTerms);
        }
        return data;
    }

    public Map<String, Object> generateMockTest(String category, String platformName, String instructions,
            String topic) {
        String effectivePlatform = (platformName == null || platformName.isBlank()) ? "HexaCore Classes" : platformName;
        String customPrompt = (instructions == null || instructions.isBlank()) ? ""
                : " ADDITIONAL INSTRUCTIONS: " + instructions;
        String topicPrompt = (topic == null || topic.isBlank()) ? ""
                : " SPECIFIC TOPIC: " + topic + ". ";

        int qCount = 5; // default
        if (instructions != null && instructions.contains("Generate EXACTLY")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("Generate EXACTLY (\\d+) independent questions").matcher(instructions);
            if (m.find()) {
                qCount = Integer.parseInt(m.group(1));
            }
        }

        String prompt = "Generate a professional mock test for a platform called " + effectivePlatform + ". "
                + topicPrompt
                + "Category: " + category + ". " +
                "The test should have " + qCount + " multiple-choice questions. " +
                "Return a JSON object with the following structure: " +
                "\"title\": (string), \"description\": (string), \"category\": (string), \"total_questions\": " + qCount + ", \"duration\": " + (qCount * 3) + ", \"passing_score\": 40, "
                +
                "\"questions\": [ { \"question_text\": (string), \"options\": [ (4 strings) ], \"correct_answer\": (index 0-3), \"explanation\": (string) } ]. "
                + customPrompt + ". "
                + "Do not include any other text except the JSON object.";

        String aiResponse = getGenerativeResponse(prompt, AiConfig.TaskType.TEST);
        return parseJsonResponse(aiResponse);
    }

    private Map<String, Object> parseJsonResponse(String response) {
        if (response == null || response.trim().isEmpty())
            return null;
        try {
            String json = response.trim();

            // Extract JSON from within markdown code blocks if present
            if (json.contains("```json")) {
                int start = json.indexOf("```json") + 7;
                int end = json.lastIndexOf("```");
                if (end > start) {
                    json = json.substring(start, end).trim();
                }
            } else if (json.contains("```")) {
                int start = json.indexOf("```") + 3;
                int end = json.lastIndexOf("```");
                if (end > start) {
                    json = json.substring(start, end).trim();
                }
            }

            // Robustness: find the first { and last }
            int firstBrace = json.indexOf("{");
            int lastBrace = json.lastIndexOf("}");
            if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
                json = json.substring(firstBrace, lastBrace + 1);
            }

            // MEGA ROBUST: Handle literal newlines that AI often sends inside JSON strings
            // Jackson/Json library fails on raw newlines inside unquoted string values
            json = cleanJsonFromUnescapedNewlines(json);

            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {
            });
        } catch (Exception e) {
            log.error("Failed to parse AI JSON response. Error: {}. Raw response: {}", e.getMessage(), response);
            return null;
        }
    }

    /**
     * Fixes "Illegal unquoted character (code 10)" by replacing raw newlines
     * inside JSON string values with \n sequences.
     */
    private String cleanJsonFromUnescapedNewlines(String json) {
        StringBuilder sb = new StringBuilder();
        boolean inString = false;
        boolean escaped = false;

        for (int i = 0; i < json.length(); i++) {
            char c = json.charAt(i);

            if (c == '"' && !escaped) {
                inString = !inString;
            }

            if (inString && (c == '\n' || c == '\r')) {
                sb.append("\\n");
                // If it's \r followed by \n, skip the next char
                if (c == '\r' && i + 1 < json.length() && json.charAt(i + 1) == '\n') {
                    i++;
                }
            } else {
                sb.append(c);
            }

            if (c == '\\') {
                escaped = !escaped;
            } else {
                escaped = false;
            }
        }
        return sb.toString();
    }

    public String testAiConnection() {
        return getGenerativeResponse("Say hello in JSON format: {\"message\": \"hello\"}", AiConfig.TaskType.BOTH);
    }
}
