package com.hexacore.backend.controller;

import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.OtpService;

@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
public class SubjectEnrollmentController {

    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final UserRepository userRepository;
    private final OtpService otpService;

    @PostMapping("/{id}/enroll")
    public ResponseEntity<?> enrollSubject(
            @PathVariable("id") String subjectId, 
            @RequestParam("user_id") String userId,
            @RequestParam("otp") String otp) {
            
        // 1. Verify OTP first
        var userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        
        if (!otpService.verifyOtp(userOpt.get().getEmail(), otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid or Expired OTP. Please try again."));
        }

        if (subjectEnrollmentRepository.existsByUserIdAndSubjectId(userId, subjectId)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Already enrolled in this bundle."));
        }

        // Limit to 1 active bundle
        long count = subjectEnrollmentRepository.countByUserId(userId);
        if (count >= 1) {
            return ResponseEntity.badRequest().body(Map.of("message", "Limit Reached: You can only enroll in up to 1 subject bundle at a time. Please unenroll from another to start this one."));
        }

        SubjectEnrollment enrollment = new SubjectEnrollment();
        enrollment.setUserId(userId);
        enrollment.setSubjectId(subjectId);
        subjectEnrollmentRepository.save(enrollment);

        return ResponseEntity.ok(Map.of("message", "Enrolled successfully in bundle!"));
    }

    @GetMapping("/enrolled")
    public ResponseEntity<List<SubjectEnrollment>> getEnrolledSubjects(@RequestParam("user_id") String userId) {
        return ResponseEntity.ok(subjectEnrollmentRepository.findByUserId(userId));
    }
    
    @DeleteMapping("/{id}/unenroll")
    public ResponseEntity<?> unenrollSubject(
            @PathVariable("id") String subjectId, 
            @RequestParam("user_id") String userId,
            @RequestParam("otp") String otp) {
            
        // 1. Verify OTP first
        var userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        
        if (!otpService.verifyOtp(userOpt.get().getEmail(), otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid or Expired OTP. Please try again."));
        }

        List<SubjectEnrollment> enrollments = subjectEnrollmentRepository.findByUserId(userId);
        SubjectEnrollment toRemove = enrollments.stream()
            .filter(e -> e.getSubjectId().equals(subjectId))
            .findFirst().orElse(null);
            
        if (toRemove != null) {
            subjectEnrollmentRepository.delete(toRemove);
            return ResponseEntity.ok(Map.of("message", "Unenrolled from bundle successfully."));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Not enrolled in this bundle."));
    }
}
