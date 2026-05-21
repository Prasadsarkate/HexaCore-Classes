package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Internship;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.InternshipRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class InternshipController {

    private final InternshipRepository internshipRepository;
    private final UserRepository userRepository;
    private final com.hexacore.backend.service.InternshipService internshipService;
    private final com.hexacore.backend.service.OtpService otpService;

    // Public Endpoint
    @GetMapping("/api/public/internships")
    public ResponseEntity<List<Internship>> getPublicInternships() {
        return ResponseEntity.ok(internshipRepository.findAll());
    }

    @PostMapping("/api/public/internships/{id}/enroll")
    public ResponseEntity<?> enrollInternship(
            @PathVariable("id") String internshipId,
            @RequestParam("user_id") String userId,
            @RequestParam("otp") String otp) {
        
        var userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        
        if (!otpService.verifyOtp(userOpt.get().getEmail(), otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid or Expired OTP. Please try again."));
        }

        try {
            var enrollment = internshipService.enroll(userId, internshipId);
            return ResponseEntity.ok(Map.of("message", "Successfully enrolled in internship", "enrollment", enrollment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // Admin Endpoints
    @GetMapping("/api/ops-admin/internships")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<Internship>> getAllInternships() {
        return ResponseEntity.ok(internshipRepository.findAll());
    }

    @PostMapping("/api/ops-admin/internships")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Internship> createInternship(
            @RequestBody Internship internship,
            Authentication authentication) {
        
        User current = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
                
        internship.setCreatedBy(current.getId());
        if (internship.getStatus() == null) {
            internship.setStatus(Internship.InternshipStatus.OPEN);
        }
        if (internship.getCurrentParticipants() == null) {
            internship.setCurrentParticipants(0);
        }
        
        return ResponseEntity.ok(internshipRepository.save(internship));
    }

    @PutMapping("/api/ops-admin/internships/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Internship> updateInternship(
            @PathVariable String id,
            @RequestBody Internship updatedInternship) {
            
        Internship existing = internshipRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Internship not found"));
                
        existing.setTitle(updatedInternship.getTitle());
        existing.setDescription(updatedInternship.getDescription());
        existing.setDurationWeeks(updatedInternship.getDurationWeeks());
        existing.setStartDate(updatedInternship.getStartDate());
        existing.setEndDate(updatedInternship.getEndDate());
        existing.setStatus(updatedInternship.getStatus());
        existing.setMaxParticipants(updatedInternship.getMaxParticipants());
        existing.setThumbnailUrl(updatedInternship.getThumbnailUrl());
        existing.setRequirements(updatedInternship.getRequirements());
        existing.setSkills(updatedInternship.getSkills());
        existing.setCertificateEnabled(updatedInternship.getCertificateEnabled());
        existing.setOfferLetterEnabled(updatedInternship.getOfferLetterEnabled());
        existing.setIsActive(updatedInternship.getIsActive());
        existing.setPrice(updatedInternship.getPrice() != null ? updatedInternship.getPrice() : 0.0);
        
        // Don't overwrite current participants, id, created_by, created_at
        existing.setUpdatedAt(LocalDateTime.now());
        
        return ResponseEntity.ok(internshipRepository.save(existing));
    }

    @DeleteMapping("/api/ops-admin/internships/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> deleteInternship(@PathVariable String id) {
        if (!internshipRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Internship not found"));
        }
        internshipRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Internship deleted"));
    }
}
