package com.hexacore.backend.repository;

import com.hexacore.backend.entity.EmailLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmailLogRepository extends JpaRepository<EmailLog, String> {
    List<EmailLog> findByUserIdOrderBySentAtDesc(String userId);
    List<EmailLog> findByEmailType(EmailLog.EmailType type);
    List<EmailLog> findByStatus(EmailLog.EmailStatus status);
    List<EmailLog> findAllByOrderBySentAtDesc();
    long countByEmailType(EmailLog.EmailType type);
    long countByStatus(EmailLog.EmailStatus status);
}
