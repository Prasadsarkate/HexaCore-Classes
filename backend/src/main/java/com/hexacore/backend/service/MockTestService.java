package com.hexacore.backend.service;

import com.hexacore.backend.dto.MockTestDetailsDto;
import com.hexacore.backend.dto.MockTestSubmitRequest;
import com.hexacore.backend.entity.MockTest;
import com.hexacore.backend.entity.MockTestQuestion;
import com.hexacore.backend.entity.MockTestResult;
import com.hexacore.backend.entity.RecentActivity;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.MockTestQuestionRepository;
import com.hexacore.backend.repository.MockTestRepository;
import com.hexacore.backend.repository.MockTestResultRepository;
import com.hexacore.backend.repository.RecentActivityRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MockTestService {
    private final MockTestRepository mockTestRepository;
    private final MockTestQuestionRepository mockTestQuestionRepository;
    private final MockTestResultRepository mockTestResultRepository;
    private final RecentActivityRepository recentActivityRepository;
    private final UserRepository userRepository;

    public List<MockTest> getMockTests(String category) {
        if (category != null && !category.trim().isEmpty()) {
            return mockTestRepository.findByCategoryOrderByCreatedAtDesc(category);
        }
        return mockTestRepository.findAllByOrderByCreatedAtDesc();
    }

    public Optional<MockTestDetailsDto> getMockTestDetails(String id) {
        Optional<MockTest> testOpt = mockTestRepository.findById(id);
        if (testOpt.isPresent()) {
            List<MockTestQuestion> questions = mockTestQuestionRepository.findByTest_Id(id);
            return Optional.of(new MockTestDetailsDto(testOpt.get(), questions));
        }
        return Optional.empty();
    }

    @Transactional
    public Map<String, Object> submitMockTest(String userEmail, MockTestSubmitRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        double percentage = 0.0;
        if (request.getTotalQuestions() != null && request.getTotalQuestions() > 0) {
            percentage = ((double) request.getCorrectAnswers() / request.getTotalQuestions()) * 100.0;
        }

        MockTestResult result = new MockTestResult();
        result.setUserId(user.getId());
        result.setTestId(request.getTestId());
        result.setScore(request.getScore());
        result.setTotalQuestions(request.getTotalQuestions());
        result.setCorrectAnswers(request.getCorrectAnswers());
        result.setPercentage(percentage);

        mockTestResultRepository.save(result);

        // Log recent activity
        RecentActivity activity = new RecentActivity();
        activity.setUserId(user.getId());
        activity.setActivityType("test_completed");
        activity.setActivityTitle("Completed Mock Test");
        activity.setActivityDescription("Scored " + String.format("%.1f", percentage) + "% in a mock test.");
        recentActivityRepository.save(activity);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Result submitted successfully.");
        response.put("id", result.getId());
        response.put("user_id", result.getUserId());
        response.put("test_id", result.getTestId());
        response.put("score", percentage); // Frontend uses score.toFixed(1) expecting a percentage
        response.put("total_questions", result.getTotalQuestions());
        response.put("correct_answers", result.getCorrectAnswers());
        response.put("percentage", percentage);
        if (result.getCompletedAt() != null) {
            response.put("completed_at", result.getCompletedAt().toString());
        }
        return response;
    }

    public List<String> getAttemptedTestIds(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mockTestResultRepository.findByUserId(user.getId())
                .stream()
                .map(MockTestResult::getTestId)
                .distinct()
                .toList();
    }

    // --- Admin Operations ---

    @Transactional
    public MockTest createMockTest(MockTest mockTest) {
        // Link all questions to this text
        if (mockTest.getQuestions() != null) {
            mockTest.setTotalQuestions(mockTest.getQuestions().size());
            for (MockTestQuestion q : mockTest.getQuestions()) {
                q.setTest(mockTest);
            }
        } else {
            mockTest.setTotalQuestions(0);
        }
        return mockTestRepository.save(mockTest);
    }

    @Transactional
    public MockTest updateMockTest(String id, MockTest updatedTest) {
        return mockTestRepository.findById(id).map(test -> {
            test.setTitle(updatedTest.getTitle());
            test.setDescription(updatedTest.getDescription());
            test.setCategory(updatedTest.getCategory());
            test.setDuration(updatedTest.getDuration());
            test.setPassingScore(updatedTest.getPassingScore());
            test.setThumbnailUrl(updatedTest.getThumbnailUrl());

            // Clear existing questions and add new ones
            if (updatedTest.getQuestions() != null) {
                test.getQuestions().clear();
                test.setTotalQuestions(updatedTest.getQuestions().size());

                // Add all new questions ensuring bidirectional linkage
                for (MockTestQuestion q : updatedTest.getQuestions()) {
                    q.setTest(test);
                    test.getQuestions().add(q);
                }
            } else {
                test.getQuestions().clear();
                test.setTotalQuestions(0);
            }

            return mockTestRepository.save(test);
        }).orElseThrow(() -> new RuntimeException("Mock Test not found"));
    }

    @Transactional
    public void deleteMockTest(String id) {
        if (!mockTestRepository.existsById(id)) {
            throw new RuntimeException("Mock Test not found: " + id);
        }
        mockTestRepository.deleteById(id);
    }
}
