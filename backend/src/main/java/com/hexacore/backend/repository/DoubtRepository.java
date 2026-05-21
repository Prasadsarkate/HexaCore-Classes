package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.entity.Doubt.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoubtRepository extends JpaRepository<Doubt, String> {
    List<Doubt> findByStudentIdOrderByCreatedAtDesc(String studentId);

    List<Doubt> findByChannelOrderByCreatedAtDesc(String channel);

    List<Doubt> findAllByOrderByCreatedAtDesc();

    List<Doubt> findByStatusOrderByCreatedAtAsc(Status status);

    long countByStatus(Status status);
}
