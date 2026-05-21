package com.hexacore.backend.repository;

import com.hexacore.backend.entity.PaymentConfig;
import com.hexacore.backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentConfigRepository extends JpaRepository<PaymentConfig, String> {
    Optional<PaymentConfig> findByEntityTypeAndEntityId(Payment.EntityType entityType, String entityId);
    List<PaymentConfig> findByEntityType(Payment.EntityType entityType);
    List<PaymentConfig> findByIsActiveTrue();
    boolean existsByEntityTypeAndEntityId(Payment.EntityType entityType, String entityId);
}
