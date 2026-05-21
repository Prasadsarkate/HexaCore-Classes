package com.hexacore.backend.controller;

import com.hexacore.backend.dto.MockTestDetailsDto;
import com.hexacore.backend.dto.MockTestSubmitRequest;
import com.hexacore.backend.entity.MockTest;
import com.hexacore.backend.service.MockTestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/mock-tests")

@RequiredArgsConstructor
public class MockTestController {
    private final MockTestService mockTestService;

    @GetMapping
    public ResponseEntity<?> getMockTests(
            @RequestParam(value = "id", required = false) String id,
            @RequestParam(value = "category", required = false) String category) {

        if (id != null && !id.trim().isEmpty()) {
            Optional<MockTestDetailsDto> details = mockTestService.getMockTestDetails(id);
            if (details.isPresent()) {
                return ResponseEntity.ok(details.get());
            }
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Test not found"));
        } else {
            List<MockTest> tests = mockTestService.getMockTests(category);
            return ResponseEntity.ok(tests);
        }
    }

    @PostMapping("/submit")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> submitTestResult(
            @RequestBody MockTestSubmitRequest request,
            Authentication authentication) {

        if (request.getTestId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Missing required data."));
        }

        try {
            String userEmail = authentication.getName();
            Map<String, Object> response = mockTestService.submitMockTest(userEmail, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to submit result.", "error", e.getMessage()));
        }
    }

    @GetMapping("/my-attempts")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getMyAttemptedTestIds(Authentication authentication) {
        String userEmail = authentication.getName();
        List<String> attemptedTestIds = mockTestService.getAttemptedTestIds(userEmail);
        return ResponseEntity.ok(attemptedTestIds);
    }

    // --- Admin Endpoints ---

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createMockTest(@RequestBody MockTest mockTest) {
        try {
            MockTest created = mockTestService.createMockTest(mockTest);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            e.printStackTrace(); // Add logging to understand failure reason
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to create mock test", "error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateMockTest(@PathVariable("id") String id, @RequestBody MockTest mockTest) {
        try {
            MockTest updated = mockTestService.updateMockTest(id, mockTest);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to update mock test", "error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteMockTest(@PathVariable("id") String id) {
        try {
            mockTestService.deleteMockTest(id);
            return ResponseEntity.ok(Map.of("message", "Mock Test deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to delete mock test", "error", e.getMessage()));
        }
    }
}
