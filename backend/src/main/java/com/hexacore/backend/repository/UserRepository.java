package com.hexacore.backend.repository;

import com.hexacore.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {
        Optional<User> findByEmail(String email);

        Optional<User> findByPhone(String phone);

        boolean existsByEmail(String email);

        java.util.List<User> findByRole(User.Role role);

        @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE u.lastActiveAt IS NOT NULL " +
                        "AND u.lastActiveAt < :cutoff " +
                        "AND (u.lastReminderSentAt IS NULL OR u.lastReminderSentAt < :reminderCutoff) " +
                        "AND EXISTS (SELECT vp FROM VideoProgress vp WHERE vp.user = u)")
        java.util.List<User> findInactiveEnrolledUsers(
                        @org.springframework.data.repository.query.Param("cutoff") java.time.LocalDateTime cutoff,
                        @org.springframework.data.repository.query.Param("reminderCutoff") java.time.LocalDateTime reminderCutoff);
}
