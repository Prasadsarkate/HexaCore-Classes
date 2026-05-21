package com.hexacore.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexacore.backend.entity.Article;
import com.hexacore.backend.entity.MockTest;
import com.hexacore.backend.entity.MockTestQuestion;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.ArticleRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
@Slf4j
@RequiredArgsConstructor
public class AutomatedContentService {

    private final AiContentGenerator aiContentGenerator;
    private final ArticleRepository articleRepository;
    private final MockTestService mockTestService;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final TaskProgressService taskProgressService;

    private static final List<String> ARTICLE_CATEGORIES = List.of("Ethical Hacking", "Tech Trends", "Programming",
            "Cyber Security", "AI & Machine Learning");
    private static final List<String> TEST_CATEGORIES = List.of("Common", "Entrance", "Skills", "Programming");

    // Runs every day at 1:00 AM
    @Scheduled(cron = "0 0 1 * * ?")
    public void generateDailyArticles() {
        generateArticles(3, null, null, null);
    }

    public String generateArticles(int count, String platformName, String instructions, String topic) {
        String taskId = taskProgressService.createTask(count);
        User admin = getAdminUser();

        new Thread(() -> {
            log.info("Starting automated article generation (task: {}, count: {})...", taskId, count);
            if (admin == null) {
                log.error("No admin user found to author automated articles.");
                taskProgressService.markAsFailed(taskId, "No admin user found");
                return;
            }

            for (int i = 0; i < count; i++) {
                String category = ARTICLE_CATEGORIES.get(new Random().nextInt(ARTICLE_CATEGORIES.size()));
                taskProgressService.updateProgress(taskId, i, "Generating " + category + " article...");
                log.info("Generating article {}/{} for category: {}", (i + 1), count, category);
                try {
                    Map<String, Object> data = aiContentGenerator.generateArticle(category, platformName, instructions,
                            topic);
                    if (data != null) {
                        saveArticle(data, admin, category);
                    } else {
                        log.error("AI content generator returned null for article category: {}", category);
                        taskProgressService.updateProgress(taskId, i,
                                "Failed: AI returned empty content for " + category);
                    }
                } catch (Exception e) {
                    log.error("Failed to generate article for category {}: {}", category, e.getMessage());
                    taskProgressService.markAsFailed(taskId,
                            "Error generating " + category + " article: " + e.getMessage());
                    return; // Stop processing further articles on failure
                }
            }
            taskProgressService.updateProgress(taskId, count, "Completed");
        }).start();

        return taskId;
    }

    // Runs every day at 2:00 AM
    @Scheduled(cron = "0 0 2 * * ?")
    public void generateDailyTests() {
        generateTests(3, null, null, null);
    }

    public String generateTests(int count, String platformName, String instructions, String topic) {
        String taskId = taskProgressService.createTask(count);

        new Thread(() -> {
            log.info("Starting automated mock test generation (task: {}, count: {})...", taskId, count);
            for (int i = 0; i < count; i++) {
                String category = TEST_CATEGORIES.get(new Random().nextInt(TEST_CATEGORIES.size()));
                taskProgressService.updateProgress(taskId, i, "Generating " + category + " mock test...");
                log.info("Generating mock test {}/{} for category: {}", (i + 1), count, category);
                try {
                    Map<String, Object> data = aiContentGenerator.generateMockTest(category, platformName,
                            instructions, topic);
                    if (data != null) {
                        saveMockTest(data);
                    } else {
                        log.error("AI content generator returned null for mock test category: {}", category);
                        taskProgressService.updateProgress(taskId, i, "Failed: AI returned empty test for " + category);
                    }
                } catch (Exception e) {
                    log.error("Failed to generate mock test for category {}: {}", category, e.getMessage());
                    taskProgressService.markAsFailed(taskId,
                            "Error generating " + category + " test: " + e.getMessage());
                    return; // Stop processing further tests on failure
                }
            }
            taskProgressService.updateProgress(taskId, count, "Completed");
        }).start();

        return taskId;
    }

    private User getAdminUser() {
        List<User> admins = userRepository.findByRole(User.Role.admin);
        if (admins.isEmpty()) {
            return userRepository.findAll().stream()
                    .filter(u -> u.getRole() == User.Role.admin)
                    .findFirst()
                    .orElse(null);
        }
        return admins.get(0);
    }

    private void saveArticle(Map<String, Object> data, User author, String category) {
        String title = (String) data.get("title");
        String content = extractContent(data);
        String readTime = (String) data.get("read_time");
        if (readTime == null) readTime = "5 min read";
        String tags = (String) data.get("tags");

        Article article = new Article();
        article.setTitle(title);
        article.setSlug(generateSlug(title));
        article.setContent(content);
        article.setReadTime(readTime);
        article.setTags(tags);
        article.setThumbnailUrl((String) data.get("thumbnail_url"));
        article.setCategory(category);
        article.setAuthor(author);
        article.setStatus(Article.ArticleStatus.published);

        articleRepository.save(article);
        log.info("Automated article saved: {}", title);
    }

    private String extractContent(Map<String, Object> data) {
        Object contentObj = data.get("content");
        
        // Scenario 1: Correct output (string)
        if (contentObj instanceof String && !((String) contentObj).trim().startsWith("{")) {
            return (String) contentObj;
        }
        
        // Scenario 2: Content is a Map (Structured AI response)
        if (contentObj instanceof Map) {
            return flattenMapToMarkdown((Map<String, Object>) contentObj);
        }

        // Scenario 3: AI ignored "content" field and put article fields in root
        Map<String, Object> rootBody = new java.util.HashMap<>(data);
        rootBody.remove("title");
        rootBody.remove("read_time");
        rootBody.remove("tags");
        rootBody.remove("thumbnail_keyword");
        rootBody.remove("thumbnail_url");
        rootBody.remove("content");
        
        if (!rootBody.isEmpty()) {
            return flattenMapToMarkdown(rootBody);
        }

        return contentObj != null ? contentObj.toString() : "";
    }

    private String flattenMapToMarkdown(Map<String, Object> map) {
        StringBuilder sb = new StringBuilder();
        // Sort to maintain some logical order if possible
        List<String> keys = map.keySet().stream().sorted().toList();
        
        for (String key : keys) {
            Object value = map.get(key);
            if (value == null) continue;
            
            // Format key as a header
            String header = key.replace("_", " ");
            header = header.substring(0, 1).toUpperCase() + header.substring(1);
            
            sb.append("## ").append(header).append("\n\n");
            
            if (value instanceof List) {
                for (Object item : (List<?>) value) {
                    sb.append("- ").append(item.toString()).append("\n");
                }
                sb.append("\n");
            } else if (value instanceof Map) {
                sb.append(flattenMapToMarkdown((Map<String, Object>) value));
            } else {
                sb.append(value.toString()).append("\n\n");
            }
        }
        return sb.toString();
    }

    @Transactional
    private void saveMockTest(Map<String, Object> data) throws JsonProcessingException {
        MockTest test = new MockTest();
        test.setTitle((String) data.get("title"));
        test.setDescription((String) data.get("description"));
        test.setCategory((String) data.get("category"));
        test.setDuration((Integer) data.get("duration"));
        test.setPassingScore((Integer) data.get("passing_score"));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> questionsData = (List<Map<String, Object>>) data.get("questions");
        for (Map<String, Object> qData : questionsData) {
            MockTestQuestion question = new MockTestQuestion();
            question.setQuestionText((String) qData.get("question_text"));
            question.setOptions(objectMapper.writeValueAsString(qData.get("options")));
            question.setCorrectOptionIndex((Integer) qData.get("correct_answer"));
            question.setExplanation((String) qData.get("explanation"));
            test.getQuestions().add(question);
        }

        mockTestService.createMockTest(test);
        log.info("Automated mock test saved: {}", test.getTitle());
    }

    private String generateSlug(String title) {
        return title.toLowerCase()
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", "-")
                + "-" + System.currentTimeMillis() % 10000;
    }
}
