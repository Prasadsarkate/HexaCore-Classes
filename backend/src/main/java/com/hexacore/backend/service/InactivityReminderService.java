package com.hexacore.backend.service;

import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InactivityReminderService {

    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public void processInactivityReminders() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);
        LocalDateTime reminderCutoff = LocalDateTime.now().minusHours(24); // Don't remind more than once a day

        List<User> inactiveUsers = userRepository.findInactiveEnrolledUsers(cutoff, reminderCutoff);

        for (User user : inactiveUsers) {
            try {
                sendReminderEmail(user);
                user.setLastReminderSentAt(LocalDateTime.now());
                userRepository.save(user);
            } catch (Exception e) {
                System.err.println("Failed to send inactivity reminder to " + user.getEmail() + ": " + e.getMessage());
            }
        }
    }

    private void sendReminderEmail(User user) {
        String subject = "Bhai, Padai Pe Dhyan Do! 📚 - HexaCore Classes";
        String body = "<html>" +
                "<body>" +
                "<h2>Namaste " + (user.getFullName() != null ? user.getFullName() : user.getUsername()) + "!</h2>" +
                "<p>Humne notice kiya ki aap pichle 24 ghanton se HexaCore Classes pe active nahi hain.</p>" +
                "<p>Consistency hi success ki chabi hai. Aapne jo courses enroll kiye hain, unhe complete karne ka yahi sahi waqt hai!</p>"
                +
                "<p>Chaliye, aaj kam se kam ek video zaroor dekhiye aur apni learning continue rakhiye.</p>" +
                "<br>" +
                "<a href='https://hexacoreclasses.in' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Abhi Padai Shuru Karein</a>"
                +
                "<br><br>" +
                "<p>Best Regards,<br>Team HexaCore Classes</p>" +
                "</body>" +
                "</html>";

        emailService.sendCustomEmail(user.getEmail(), subject, body);
    }
}
