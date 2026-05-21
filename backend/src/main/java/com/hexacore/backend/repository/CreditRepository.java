package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Credit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CreditRepository extends JpaRepository<Credit, String> {
    List<Credit> findAllByOrderByCreatedAtDesc();
}
