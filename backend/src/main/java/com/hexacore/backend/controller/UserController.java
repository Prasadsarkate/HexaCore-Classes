package com.hexacore.backend.controller;

import com.hexacore.backend.dto.UserDto;
import com.hexacore.backend.entity.Certificate;
import com.hexacore.backend.entity.InternshipEnrollment;
import com.hexacore.backend.entity.SubjectEnrollment;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.entity.VideoProgress;
import com.hexacore.backend.repository.CertificateRepository;
import com.hexacore.backend.repository.InternshipEnrollmentRepository;
import com.hexacore.backend.repository.SubjectEnrollmentRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.VideoProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")

@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final SubjectEnrollmentRepository subjectEnrollmentRepository;
    private final InternshipEnrollmentRepository internshipEnrollmentRepository;
    private final CertificateRepository certificateRepository;
    private final VideoProgressRepository videoProgressRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            Optional<User> optionalUser = userRepository.findByEmail(email);
            if (optionalUser.isPresent()) {
                User u = optionalUser.get();
                UserDto dto = UserDto.builder()
                        .id(u.getId())
                        .email(u.getEmail())
                        .username(u.getUsername())
                        .fullName(u.getFullName())
                        .role(u.getRole() != null ? u.getRole().name() : "user")
                        .avatarUrl(u.getAvatarUrl())
                        .phone(u.getPhone())
                        .bio(u.getBio())
                        .dateOfBirth(u.getDateOfBirth() != null ? u.getDateOfBirth().toString() : null)
                        .facebookUrl(u.getFacebookUrl())
                        .twitterUrl(u.getTwitterUrl())
                        .linkedinUrl(u.getLinkedinUrl())
                        .instagramUrl(u.getInstagramUrl())
                        .build();
                return ResponseEntity.ok(dto);
            }
        }
        return ResponseEntity.status(401).body(Map.of("message", "Not authenticated"));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> body) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            Optional<User> optionalUser = userRepository.findByEmail(email);
            if (optionalUser.isPresent()) {
                User user = optionalUser.get();
                if (body.containsKey("fullName")) {
                    user.setFullName(body.get("fullName"));
                }
                if (body.containsKey("phone")) {
                    user.setPhone(body.get("phone"));
                }
                userRepository.save(user);
                return ResponseEntity.ok(Map.of("message", "Profile updated successfully"));
            }
        }
        return ResponseEntity.status(401).body(Map.of("message", "Not authenticated"));
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<?> getDashboardSummary() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principal instanceof UserDetails userDetails)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not authenticated"));
        }

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<SubjectEnrollment> subjectEnrollments = subjectEnrollmentRepository.findByUserId(user.getId());
        List<InternshipEnrollment> internshipEnrollments = internshipEnrollmentRepository.findByUserId(user.getId());
        List<Certificate> certificates = certificateRepository.findByUserId(user.getId());
        int completedVideos = videoProgressRepository.findByUserId(user.getId())
                .stream()
                .mapToInt(v -> Boolean.TRUE.equals(v.getCompleted()) ? 1 : 0)
                .sum();

        return ResponseEntity.ok(Map.of(
                "enrolled_courses", subjectEnrollments.size(),
                "active_internships", internshipEnrollments.stream()
                        .filter(e -> e.getStatus() == InternshipEnrollment.EnrollmentStatus.ENROLLED
                                || e.getStatus() == InternshipEnrollment.EnrollmentStatus.IN_PROGRESS)
                        .count(),
                "completed_internships", internshipEnrollments.stream()
                        .filter(e -> e.getStatus() == InternshipEnrollment.EnrollmentStatus.COMPLETED)
                        .count(),
                "certificates_earned", certificates.size(),
                "completed_videos", completedVideos));
    }

    @GetMapping
    public ResponseEntity<?> getUsers(@RequestParam(value = "id", required = false) String id) {
        if (id != null) {
            Optional<User> optionalUser = userRepository.findById(id);
            if (optionalUser.isPresent()) {
                User u = optionalUser.get();
                String roleName = "user";
                try {
                    if (u.getRole() != null)
                        roleName = u.getRole().name();
                } catch (Exception e) {
                }

                UserDto dto = UserDto.builder()
                        .id(u.getId())
                        .email(u.getEmail())
                        .username(u.getUsername())
                        .fullName(u.getFullName())
                        .role(roleName)
                        .avatarUrl(u.getAvatarUrl())
                        .phone(u.getPhone())
                        .bio(u.getBio())
                        .dateOfBirth(u.getDateOfBirth() != null ? u.getDateOfBirth().toString() : null)
                        .facebookUrl(u.getFacebookUrl())
                        .twitterUrl(u.getTwitterUrl())
                        .linkedinUrl(u.getLinkedinUrl())
                        .instagramUrl(u.getInstagramUrl())
                        .build();
                return ResponseEntity.ok(dto);
            }
            return ResponseEntity.notFound().build();
        }

        List<User> users = userRepository.findAll();
        List<UserDto> userDtos = users.stream().map(u -> {
            String roleName = "user";
            try {
                if (u.getRole() != null) {
                    roleName = u.getRole().name();
                }
            } catch (Exception e) {
                // Ignore missing enums from PHP database
            }
            return UserDto.builder()
                    .id(u.getId())
                    .email(u.getEmail())
                    .username(u.getUsername())
                    .fullName(u.getFullName())
                    .role(roleName)
                    .avatarUrl(u.getAvatarUrl())
                    .build();
        }).collect(Collectors.toList());

        return ResponseEntity.ok(userDtos);
    }

    /**
     * Update user role — SUPER ADMIN ONLY.
     * Prevents privilege escalation: only super_admin can assign roles.
     */
    @PutMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> updateUserRole(@RequestParam("id") String id, @RequestBody Map<String, String> body) {
        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isPresent()) {
            User user = optionalUser.get();
            String roleStr = body.get("role");
            if (roleStr != null) {
                try {
                    // Prevent assigning super_admin role via this endpoint
                    if ("super_admin".equalsIgnoreCase(roleStr)) {
                        return ResponseEntity.status(403)
                                .body(Map.of("message", "Cannot assign super_admin role via this endpoint"));
                    }
                    User.Role role = User.Role.valueOf(roleStr);
                    user.setRole(role);
                    userRepository.save(user);
                    return ResponseEntity.ok(Map.of("message", "User role updated to " + role.name()));
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Invalid role: " + roleStr));
                }
            }
            return ResponseEntity.badRequest().body(Map.of("message", "Role is required"));
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Delete user — SUPER ADMIN ONLY.
     */
    @DeleteMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> deleteUser(@RequestParam("id") String id) {
        if (userRepository.existsById(id)) {
            // Prevent deleting super_admin accounts
            Optional<User> optionalUser = userRepository.findById(id);
            if (optionalUser.isPresent() && optionalUser.get().getRole() == User.Role.super_admin) {
                return ResponseEntity.status(403)
                        .body(Map.of("message", "Cannot delete a Super Admin account"));
            }
            try {
                userRepository.deleteById(id);
                return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(Map.of("message",
                        "Could not delete user. They may have active doubts, answers, or votes linked to their account."));
            }
        }
        return ResponseEntity.notFound().build();
    }
}
