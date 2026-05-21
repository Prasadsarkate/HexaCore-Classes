package com.hexacore.backend.config;

import com.hexacore.backend.service.InactivityReminderService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ReminderScheduler {

    private final InactivityReminderService inactivityReminderService;

    // Run every hour at the top of the hour
    @Scheduled(cron = "0 0 * * * *")
    public void checkInactivity() {
        System.out.println("⏰ Running Inactivity Reminder Scheduler...");
        inactivityReminderService.processInactivityReminders();
    }
}
