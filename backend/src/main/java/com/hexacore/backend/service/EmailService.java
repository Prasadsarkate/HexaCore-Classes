package com.hexacore.backend.service;

import com.hexacore.backend.entity.EmailLog;
import com.hexacore.backend.repository.EmailLogRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender javaMailSender;
    private final EmailLogRepository emailLogRepository;

    @Value("${spring.mail.username}")
    private String senderEmail;

    // ─── OTP Email (existing) ────────────────────────────────

    public void sendOTPEmail(String to, String otp) {
        if (senderEmail == null || senderEmail.isEmpty()) {
            log.error("SMTP sender email is not configured in application.properties!");
            senderEmail = "hexacoreclasses@gmail.com"; // Emergency fallback
        }
        
        try {
            log.info("Attempting to send OTP email to {} using sender {}", to, senderEmail);
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("Your OTP for HexaCore Classes");

            String htmlMsg = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;'>"
                    +
                    "<div style='background-color: #2563eb; color: white; padding: 20px; text-align: center;'>" +
                    "<h2 style='margin: 0;'>HexaCore Classes</h2>" +
                    "</div>" +
                    "<div style='padding: 30px; background-color: #ffffff;'>" +
                    "<p style='font-size: 16px; color: #333;'>Hello,</p>" +
                    "<p style='font-size: 16px; color: #333;'>Your OTP for verification is:</p>" +
                    "<div style='background-color: #f3f4f6; border-radius: 4px; padding: 15px; margin: 20px 0; text-align: center;'>"
                    +
                    "<h1 style='margin: 0; color: #2563eb; letter-spacing: 5px;'>" + otp + "</h1>" +
                    "</div>" +
                    "<p style='font-size: 14px; color: #666; margin-top: 20px;'>This OTP is valid for 10 minutes. Do not share it with anyone.</p>"
                    +
                    "</div>" +
                    "<div style='background-color: #f9fafb; padding: 15px; text-align: center; border-top: 1px solid #e0e0e0;'>"
                    +
                    "<p style='font-size: 12px; color: #9ca3af; margin: 0;'>© " + java.time.Year.now().getValue()
                    + " HexaCore Classes. All rights reserved.</p>" +
                    "</div>" +
                    "</div>";

            helper.setText(htmlMsg, true);
            javaMailSender.send(message);
            log.info("OTP email sent successfully to: {}", to);

            logEmail(null, to, "Your OTP for HexaCore Classes", "OTP: " + otp, EmailLog.EmailType.OTP, EmailLog.EmailStatus.SENT, null, null);

        } catch (Exception e) {
            log.error("CRITICAL: Failed to send OTP email to: {}. Error type: {}. Message: {}", to, e.getClass().getName(), e.getMessage());
            logEmail(null, to, "Your OTP for HexaCore Classes", "OTP: " + otp, EmailLog.EmailType.OTP, EmailLog.EmailStatus.FAILED, null, e.getMessage());
        }
    }

    // ─── Custom Email ────────────────────────────────

    public void sendCustomEmail(String to, String subject, String body) {
        sendCustomEmail(null, to, subject, body, null);
    }

    public void sendCustomEmail(String userId, String to, String subject, String body, String sentBy) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, true);

            javaMailSender.send(message);
            log.info("Custom email sent successfully to: {}", to);

            logEmail(userId, to, subject, body.substring(0, Math.min(body.length(), 200)), EmailLog.EmailType.CUSTOM, EmailLog.EmailStatus.SENT, sentBy, null);
        } catch (MessagingException e) {
            log.error("Failed to send custom email to: {}", to, e);
            logEmail(userId, to, subject, body.substring(0, Math.min(body.length(), 200)), EmailLog.EmailType.CUSTOM, EmailLog.EmailStatus.FAILED, sentBy, e.getMessage());
            throw new RuntimeException("Failed to send email");
        }
    }

    // ─── Offer Letter Email ────────────────────────────────

    public void sendOfferLetter(String userId, String to, String userName, String internshipTitle, String startDate, String duration) {
        String subject = "Offer Letter — " + internshipTitle + " | HexaCore Classes";
        String htmlBody = buildOfferLetterHtml(userName, internshipTitle, startDate, duration);

        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            javaMailSender.send(message);
            log.info("Offer letter sent to: {} for internship: {}", to, internshipTitle);

            logEmail(userId, to, subject, "Offer letter for " + internshipTitle, EmailLog.EmailType.OFFER_LETTER, EmailLog.EmailStatus.SENT, null, null);
        } catch (Exception e) {
            log.error("Failed to send offer letter to: {}", to, e);
            logEmail(userId, to, subject, "Offer letter for " + internshipTitle, EmailLog.EmailType.OFFER_LETTER, EmailLog.EmailStatus.FAILED, null, e.getMessage());
            throw new RuntimeException("Failed to send offer letter");
        }
    }

    // ─── Certificate Email ────────────────────────────────

    public void sendCertificateEmail(String userId, String to, String userName, String certificateNo, String certificateType, String title) {
        String subject = certificateType + " Certificate — " + title + " | HexaCore Classes";
        String htmlBody = buildCertificateEmailHtml(userName, certificateNo, certificateType, title);

        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            javaMailSender.send(message);
            log.info("Certificate email sent to: {} for: {}", to, title);

            logEmail(userId, to, subject, "Certificate: " + certificateNo, EmailLog.EmailType.CERTIFICATE, EmailLog.EmailStatus.SENT, null, null);
        } catch (Exception e) {
            log.error("Failed to send certificate email to: {}", to, e);
            logEmail(userId, to, subject, "Certificate: " + certificateNo, EmailLog.EmailType.CERTIFICATE, EmailLog.EmailStatus.FAILED, null, e.getMessage());
            throw new RuntimeException("Failed to send certificate email");
        }
    }

    // ─── Bulk Email ────────────────────────────────

    public int sendBulkEmail(List<String> emails, String subject, String body, String sentBy) {
        int successCount = 0;
        for (String email : emails) {
            try {
                MimeMessage message = javaMailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

                helper.setFrom(senderEmail);
                helper.setTo(email);
                helper.setSubject(subject);
                helper.setText(body, true);

                javaMailSender.send(message);
                successCount++;

                logEmail(null, email, subject, body.substring(0, Math.min(body.length(), 200)), EmailLog.EmailType.BULK, EmailLog.EmailStatus.SENT, sentBy, null);
            } catch (Exception e) {
                log.error("Bulk email failed for: {}", email, e);
                logEmail(null, email, subject, body.substring(0, Math.min(body.length(), 200)), EmailLog.EmailType.BULK, EmailLog.EmailStatus.FAILED, sentBy, e.getMessage());
            }
        }
        return successCount;
    }

    // ─── Email Logs ────────────────────────────────

    public List<EmailLog> getEmailLogs() {
        return emailLogRepository.findAllByOrderBySentAtDesc();
    }

    public List<EmailLog> getEmailLogsByUser(String userId) {
        return emailLogRepository.findByUserIdOrderBySentAtDesc(userId);
    }

    // ─── Private Helpers ────────────────────────────────

    private void logEmail(String userId, String emailTo, String subject, String bodyPreview, EmailLog.EmailType type, EmailLog.EmailStatus status, String sentBy, String errorMessage) {
        try {
            EmailLog emailLog = new EmailLog();
            emailLog.setUserId(userId);
            emailLog.setEmailTo(emailTo);
            emailLog.setSubject(subject);
            emailLog.setBodyPreview(bodyPreview);
            emailLog.setEmailType(type);
            emailLog.setStatus(status);
            emailLog.setSentBy(sentBy);
            emailLog.setErrorMessage(errorMessage);
            emailLogRepository.save(emailLog);
        } catch (Exception e) {
            log.error("Failed to save email log", e);
        }
    }

    private String buildOfferLetterHtml(String userName, String internshipTitle, String startDate, String duration) {
        return "<div style='font-family: Georgia, serif; max-width: 700px; margin: 0 auto; border: 2px solid #1e40af; border-radius: 12px; overflow: hidden;'>"
                + "<div style='background: linear-gradient(135deg, #1e40af, #3b82f6); color: white; padding: 40px; text-align: center;'>"
                + "<h1 style='margin: 0; font-size: 28px; letter-spacing: 2px;'>OFFER LETTER</h1>"
                + "<p style='margin: 8px 0 0; opacity: 0.9; font-size: 14px;'>HexaCore Classes</p>"
                + "</div>"
                + "<div style='padding: 40px; background: #ffffff;'>"
                + "<p style='font-size: 16px; color: #333; line-height: 1.8;'>Dear <strong>" + userName + "</strong>,</p>"
                + "<p style='font-size: 15px; color: #444; line-height: 1.8;'>We are pleased to inform you that you have been selected for the <strong style='color: #1e40af;'>" + internshipTitle + "</strong> program at HexaCore Classes.</p>"
                + "<div style='background: #f0f4ff; border-left: 4px solid #1e40af; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0;'>"
                + "<p style='margin: 0 0 8px; font-size: 14px;'><strong>Program:</strong> " + internshipTitle + "</p>"
                + "<p style='margin: 0 0 8px; font-size: 14px;'><strong>Start Date:</strong> " + startDate + "</p>"
                + "<p style='margin: 0; font-size: 14px;'><strong>Duration:</strong> " + duration + "</p>"
                + "</div>"
                + "<p style='font-size: 15px; color: #444; line-height: 1.8;'>Upon successful completion, you will receive an official <strong>Certificate of Completion</strong>.</p>"
                + "<p style='font-size: 15px; color: #444; line-height: 1.8; margin-top: 30px;'>We look forward to working with you.</p>"
                + "<p style='font-size: 15px; color: #333; margin-top: 20px;'>Warm regards,<br/><strong>Team HexaCore Classes</strong></p>"
                + "</div>"
                + "<div style='background: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;'>"
                + "<p style='font-size: 12px; color: #94a3b8; margin: 0;'>© " + java.time.Year.now().getValue() + " HexaCore Classes. All rights reserved.</p>"
                + "</div>"
                + "</div>";
    }

    private String buildCertificateEmailHtml(String userName, String certificateNo, String certificateType, String title) {
        return "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden;'>"
                + "<div style='background: linear-gradient(135deg, #059669, #10b981); color: white; padding: 30px; text-align: center;'>"
                + "<h2 style='margin: 0;'>🎉 Congratulations!</h2>"
                + "<p style='margin: 8px 0 0; opacity: 0.9;'>Your certificate is ready</p>"
                + "</div>"
                + "<div style='padding: 30px; background: #ffffff;'>"
                + "<p style='font-size: 16px; color: #333;'>Dear <strong>" + userName + "</strong>,</p>"
                + "<p style='font-size: 15px; color: #444; line-height: 1.6;'>We're delighted to inform you that your <strong>" + certificateType + "</strong> certificate for <strong style='color: #059669;'>" + title + "</strong> has been issued.</p>"
                + "<div style='background: #f0fdf4; border: 1px solid #bbf7d0; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center;'>"
                + "<p style='margin: 0 0 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; color: #666;'>Certificate Number</p>"
                + "<p style='margin: 0; font-size: 24px; font-weight: bold; color: #059669; letter-spacing: 3px;'>" + certificateNo + "</p>"
                + "</div>"
                + "<p style='font-size: 14px; color: #666;'>You can verify and download your certificate from your dashboard.</p>"
                + "</div>"
                + "<div style='background: #f9fafb; padding: 15px; text-align: center; border-top: 1px solid #e0e0e0;'>"
                + "<p style='font-size: 12px; color: #9ca3af; margin: 0;'>© " + java.time.Year.now().getValue() + " HexaCore Classes. All rights reserved.</p>"
                + "</div>"
                + "</div>";
    }
}
