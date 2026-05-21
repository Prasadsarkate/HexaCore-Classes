package com.hexacore.backend.repository;

import com.hexacore.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, String> {
    List<Task> findByUserId(String userId);
    List<Task> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Task> findByUserIdAndStatus(String userId, Task.TaskStatus status);
    List<Task> findByRelatedEntityTypeAndRelatedEntityId(String entityType, String entityId);
    List<Task> findByAssignedBy(String assignedBy);
    long countByUserIdAndStatus(String userId, Task.TaskStatus status);
    List<Task> findAllByOrderByCreatedAtDesc();
}
