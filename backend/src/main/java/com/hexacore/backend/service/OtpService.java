package com.hexacore.backend.service;

import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {
    private final ConcurrentHashMap<String, String> otpMap = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, LocalDateTime> expiryMap = new ConcurrentHashMap<>();

    public String generateOtp(String email) {
        // Generate 6 digit random number
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        otpMap.put(email, otp);
        expiryMap.put(email, LocalDateTime.now().plusMinutes(10)); // 10 mins expiry
        return otp;
    }

    public boolean verifyOtp(String email, String otp) {
        if (email == null || otp == null) return false;
        
        String savedOtp = otpMap.get(email);
        LocalDateTime expiry = expiryMap.get(email);

        if (savedOtp == null || expiry == null) {
            return false;
        }

        if (expiry.isBefore(LocalDateTime.now())) {
            otpMap.remove(email);
            expiryMap.remove(email);
            return false;
        }

        if (savedOtp.equals(otp)) {
            otpMap.remove(email);
            expiryMap.remove(email);
            return true;
        }

        return false;
    }
}
