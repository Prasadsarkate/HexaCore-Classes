package com.hexacore.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
        System.out.println("🚀 HexaCore Spring Boot Backend Started Successfully 🚀");
    }

    @Bean
    public ApplicationRunner runDatabasePatch(JdbcTemplate jdbcTemplate) {
        return args -> {
            try {
                int updated = jdbcTemplate.update("UPDATE users SET role = 'user' WHERE role = '' OR role IS NULL");
                if (updated > 0) {
                    System.out.println("🔧 Patched " + updated + " users with empty roles to default 'user' 🔧");
                }
            } catch (Exception e) {
                System.out.println("🔧 Database Patch Skipped: " + e.getMessage());
            }
        };
    }

}
