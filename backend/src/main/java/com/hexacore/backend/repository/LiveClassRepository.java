package com.hexacore.backend.repository;

import com.hexacore.backend.entity.LiveClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LiveClassRepository extends JpaRepository<LiveClass, String> {
    List<LiveClass> findByStatusOrderByScheduledAtAsc(LiveClass.Status status);
    List<LiveClass> findByStatusInOrderByScheduledAtAsc(List<LiveClass.Status> statuses);
}
