package com.hexacore.backend.controller;

import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.EmailService;
import com.hexacore.backend.service.OtpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/otp")
@RequiredArgsConstructor
@Slf4j
public class OtpController {

    private final OtpService otpService;
    private final EmailService emailService;
    private final UserRepository userRepository;

    @PostMapping("/send")
    public ResponseEntity<?> sendOtp(@RequestParam("user_id") String userId) {
        log.info("Request to send OTP for user_id: {}", userId);
        
        var userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found with ID provided."));
        }

        String email = userOpt.get().getEmail();
        if (email == null || email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User has no registered email."));
        }

        String otp = otpService.generateOtp(email);
        
        // Asynchronous send can be added if it delays response, but okay for this small scope
        emailService.sendOTPEmail(email, otp);
        
        log.info("OTP sent successfully to: {}", email);
        return ResponseEntity.ok(Map.of(
            "success", true, 
            "message", "Verification OTP sent to your registered email: " + maskEmail(email)
        ));
    }

    private String maskEmail(String email) {
        int atIndex = email.indexOf("@");
        if (atIndex <= 2) return email; // too short to mask
        return email.substring(0, 2) + "****" + email.substring(atIndex - 1);
    }
}
