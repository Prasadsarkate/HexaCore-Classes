package com.hexacore.backend.controller;

import com.hexacore.backend.dto.AuthRequest;
import com.hexacore.backend.dto.AuthResponse;
import com.hexacore.backend.dto.UserDto;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.security.JwtService;
import com.hexacore.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.Optional;

import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.EmailService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody User request,
            jakarta.servlet.http.HttpServletResponse response) {
        request.setPasswordHash(passwordEncoder.encode(request.getPasswordHash()));
        User savedUser = userService.registerUser(request);

        // Generate and save 6 digit OTP
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        savedUser.setOtpCode(otp);
        savedUser.setOtpExpiry(java.time.LocalDateTime.now().plusMinutes(10));
        userRepository.save(savedUser);

        // Send registration OTP
        try {
            emailService.sendOTPEmail(savedUser.getEmail(), otp);
        } catch (Exception e) {
            System.err.println("Could not send email to " + savedUser.getEmail() + " : " + e.getMessage());
        }

        // Return success message. Token will only be issued after OTP verification.
        return ResponseEntity.ok(AuthResponse.builder()
                .message("OTP sent to " + savedUser.getEmail())
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request,
            jakarta.servlet.http.HttpServletResponse response) {

        // -------------------------------------

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()));

            UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
            Optional<User> optionalUser = userService.findByEmail(request.getEmail());

            if (optionalUser.isPresent()) {
                User user = optionalUser.get();
                String jwtToken = jwtService.generateToken(userDetails, user.getId(), user.getRole().name());

                attachJwtCookie(response, jwtToken);

                UserDto userDto = UserDto.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .username(user.getUsername())
                        .fullName(user.getFullName())
                        .role(user.getRole().name())
                        .avatarUrl(user.getAvatarUrl())
                        .phone(user.getPhone())
                        .bio(user.getBio())
                        .dateOfBirth(user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : null)
                        .facebookUrl(user.getFacebookUrl())
                        .twitterUrl(user.getTwitterUrl())
                        .linkedinUrl(user.getLinkedinUrl())
                        .instagramUrl(user.getInstagramUrl())
                        .build();

                return ResponseEntity.ok(AuthResponse.builder()
                        .token(jwtToken)
                        .user(userDto)
                        .build());
            } else {
                return ResponseEntity.status(401)
                        .body(java.util.Map.of("message", "Invalid credentials"));
            }

        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(java.util.Map.of("message", "Invalid email or password"));
        }
    }

    @PostMapping("/update_profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> payload) {
        System.out.println("DEBUG: update_profile payload: " + payload);
        try {
            String userId = (String) payload.get("user_id");
            if (userId == null) {
                System.out.println("DEBUG: user_id is null in payload");
                return ResponseEntity.badRequest().body(Map.of("message", "User ID is required"));
            }
            System.out.println("DEBUG: updating user: " + userId);

            Optional<User> optionalUser = userRepository.findById(userId);
            if (!optionalUser.isPresent()) {
                return ResponseEntity.status(404).body(Map.of("message", "User not found"));
            }

            User user = optionalUser.get();

            if (payload.containsKey("full_name"))
                user.setFullName((String) payload.get("full_name"));
            if (payload.containsKey("phone"))
                user.setPhone((String) payload.get("phone"));
            if (payload.containsKey("bio"))
                user.setBio((String) payload.get("bio"));
            if (payload.containsKey("avatar_url"))
                user.setAvatarUrl((String) payload.get("avatar_url"));
            if (payload.containsKey("facebook_url"))
                user.setFacebookUrl((String) payload.get("facebook_url"));
            if (payload.containsKey("twitter_url"))
                user.setTwitterUrl((String) payload.get("twitter_url"));
            if (payload.containsKey("linkedin_url"))
                user.setLinkedinUrl((String) payload.get("linkedin_url"));
            if (payload.containsKey("instagram_url"))
                user.setInstagramUrl((String) payload.get("instagram_url"));

            if (payload.containsKey("date_of_birth") && payload.get("date_of_birth") != null) {
                String dob = (String) payload.get("date_of_birth");
                if (!dob.isEmpty()) {
                    user.setDateOfBirth(LocalDate.parse(dob, DateTimeFormatter.ISO_LOCAL_DATE));
                }
            }

            userRepository.save(user);
            System.out.println("DEBUG: user saved successfully: " + user.getId());

            UserDto updatedDto = UserDto.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .username(user.getUsername())
                    .fullName(user.getFullName())
                    .role(user.getRole().name())
                    .avatarUrl(user.getAvatarUrl())
                    .phone(user.getPhone())
                    .bio(user.getBio())
                    .dateOfBirth(user.getDateOfBirth() != null ? user.getDateOfBirth().toString() : null)
                    .facebookUrl(user.getFacebookUrl())
                    .twitterUrl(user.getTwitterUrl())
                    .linkedinUrl(user.getLinkedinUrl())
                    .instagramUrl(user.getInstagramUrl())
                    .build();

            return ResponseEntity.ok(Map.of("message", "Profile updated successfully", "user", updatedDto));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Error updating profile: " + e.getMessage()));
        }
    }

    @PostMapping("/change_password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, Object> payload) {
        try {
            String userId = (String) payload.get("user_id");
            String currentPassword = (String) payload.get("current_password");
            String newPassword = (String) payload.get("new_password");

            if (userId == null || currentPassword == null || newPassword == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "User ID, current password, and new password are required"));
            }

            Optional<User> optionalUser = userRepository.findById(userId);
            if (!optionalUser.isPresent()) {
                return ResponseEntity.status(404).body(Map.of("message", "User not found"));
            }

            User user = optionalUser.get();

            if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
                return ResponseEntity.status(401).body(Map.of("message", "Incorrect current password"));
            }

            user.setPasswordHash(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Error changing password: " + e.getMessage()));
        }
    }

    @PostMapping("/forgot_password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        Optional<User> userOptional = userRepository.findByEmail(email);

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            String otp = String.format("%06d", new java.util.Random().nextInt(999999));
            user.setOtpCode(otp);
            user.setOtpExpiry(java.time.LocalDateTime.now().plusMinutes(10));
            userRepository.save(user);

            try {
                emailService.sendOTPEmail(email, otp);
                return ResponseEntity.ok(Map.of("message", "OTP sent to your email"));
            } catch (Exception e) {
                return ResponseEntity.status(500).body(Map.of("message", "Failed to send email"));
            }
        }
        return ResponseEntity.status(404).body(Map.of("message", "User not found"));
    }

    @PostMapping("/verify_otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request,
            jakarta.servlet.http.HttpServletResponse response) {
        String email = request.get("email");
        String otp = request.get("otp");

        Optional<User> userOptional = userRepository.findByEmail(email);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (otp.equals(user.getOtpCode()) && user.getOtpExpiry().isAfter(java.time.LocalDateTime.now())) {
                user.setIsVerified(true);
                user.setOtpCode(null);
                user.setOtpExpiry(null);
                userRepository.save(user);

                UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
                String jwtToken = jwtService.generateToken(userDetails, user.getId(), user.getRole().name());

                attachJwtCookie(response, jwtToken);

                UserDto userDto = UserDto.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .username(user.getUsername())
                        .fullName(user.getFullName())
                        .role(user.getRole().name())
                        .avatarUrl(user.getAvatarUrl())
                        .build();

                return ResponseEntity.ok(AuthResponse.builder()
                        .token(jwtToken)
                        .user(userDto)
                        .build());
            }
            return ResponseEntity.status(400).body(Map.of("message", "Invalid or expired OTP"));
        }
        return ResponseEntity.status(404).body(Map.of("message", "User not found"));
    }

    @PostMapping("/reset_password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("new_password");

        Optional<User> userOptional = userRepository.findByEmail(email);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (otp.equals(user.getOtpCode()) && user.getOtpExpiry().isAfter(java.time.LocalDateTime.now())) {
                user.setPasswordHash(passwordEncoder.encode(newPassword));
                user.setOtpCode(null);
                user.setOtpExpiry(null);
                userRepository.save(user);
                return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
            }
            return ResponseEntity.status(400).body(Map.of("message", "Invalid or expired OTP"));
        }
        return ResponseEntity.status(404).body(Map.of("message", "User not found"));
    }

    @PostMapping("/google_login")
    public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> request,
            jakarta.servlet.http.HttpServletResponse response) {
        String token = request.get("token");
        if (token == null || token.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Token is required"));
        }

        try {
            // 1. Verify token and get user info from Google
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            String userInfoUrl = "https://www.googleapis.com/oauth2/v3/userinfo?access_token=" + token;
            ResponseEntity<Map<String, Object>> googleResponse = restTemplate.exchange(
                    userInfoUrl,
                    org.springframework.http.HttpMethod.GET,
                    null,
                    new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {
                    });

            if (!googleResponse.getStatusCode().is2xxSuccessful() || googleResponse.getBody() == null) {
                return ResponseEntity.status(401).body(Map.of("message", "Invalid Google token"));
            }

            Map<String, Object> userData = googleResponse.getBody();
            String email = (String) userData.get("email");
            String name = (String) userData.get("name");
            String picture = (String) userData.get("picture");

            // 2. Find or create user
            Optional<User> userOptional = userRepository.findByEmail(email);
            User user;
            if (userOptional.isPresent()) {
                user = userOptional.get();
                // Update name/avatar if they've changed
                if (name != null)
                    user.setFullName(name);
                if (picture != null)
                    user.setAvatarUrl(picture);
            } else {
                user = new User();
                user.setEmail(email);
                user.setFullName(name);
                user.setUsername(email.split("@")[0]); // Default username
                user.setAvatarUrl(picture);
                user.setRole(User.Role.user); // Default role
                user.setIsVerified(true); // Google emails are already verified
                user.setPasswordHash("OAUTH_USER"); // Fallback for DB constraint
            }
            userRepository.save(user);

            // 3. Generate JWT
            UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
            String jwtToken = jwtService.generateToken(userDetails, user.getId(), user.getRole().name());

            attachJwtCookie(response, jwtToken);

            UserDto userDto = UserDto.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .username(user.getUsername())
                    .fullName(user.getFullName())
                    .role(user.getRole().name())
                    .avatarUrl(user.getAvatarUrl())
                    .build();

            return ResponseEntity.ok(AuthResponse.builder()
                    .token(jwtToken)
                    .user(userDto)
                    .build());

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Google Auth Error: " + e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(jakarta.servlet.http.HttpServletResponse response) {
        clearJwtCookie(response);
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    private void attachJwtCookie(jakarta.servlet.http.HttpServletResponse response, String token) {
        // We use a manual header because standard Cookie class doesn't support SameSite=None well in older servlet versions
        // In production (HTTPS), we MUST use SameSite=None and Secure for cross-site cookie persistence
        
        long maxAge = 7 * 24 * 60 * 60; // 7 days
        
        // Base cookie string
        String cookieValue = "jwt=" + token + "; Path=/; HttpOnly; Max-Age=" + maxAge;
        
        // Detect if we should use Secure/None
        // For production domains, always use Secure; SameSite=None
        // For localhost, use SameSite=Lax (Secure is optional but avoids 'None' issues on HTTP)
        
        response.addHeader("Set-Cookie", cookieValue + "; SameSite=None; Secure");
    }

    private void clearJwtCookie(jakarta.servlet.http.HttpServletResponse response) {
        response.addHeader("Set-Cookie", "jwt=; Path=/; HttpOnly; Max-Age=0; SameSite=None; Secure");
    }
}
