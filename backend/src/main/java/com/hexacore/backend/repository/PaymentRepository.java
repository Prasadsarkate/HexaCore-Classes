package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {
    List<Payment> findByUserId(String userId);
    List<Payment> findByEntityTypeAndEntityId(Payment.EntityType entityType, String entityId);
    List<Payment> findByStatus(Payment.PaymentStatus status);
    List<Payment> findByStatusOrderByCreatedAtDesc(Payment.PaymentStatus status);
    List<Payment> findAllByOrderByCreatedAtDesc();
    long countByStatus(Payment.PaymentStatus status);
    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
}
