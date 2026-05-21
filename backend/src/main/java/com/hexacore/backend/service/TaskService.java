package com.hexacore.backend.service;

import com.hexacore.backend.entity.Task;
import com.hexacore.backend.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;

    // ─── CRUD ────────────────────────────────────────────

    public List<Task> getAllTasks() {
        return taskRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Task> getTasksByUser(String userId) {
        return taskRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Task> getTasksByUserAndStatus(String userId, Task.TaskStatus status) {
        return taskRepository.findByUserIdAndStatus(userId, status);
    }

    public Optional<Task> getById(String id) {
        return taskRepository.findById(id);
    }

    @Transactional
    public Task create(Task task) {
        return taskRepository.save(task);
    }

    @Transactional
    public Task update(String id, Task data) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (data.getTitle() != null) existing.setTitle(data.getTitle());
        if (data.getDescription() != null) existing.setDescription(data.getDescription());
        if (data.getTaskType() != null) existing.setTaskType(data.getTaskType());
        if (data.getStatus() != null) existing.setStatus(data.getStatus());
        if (data.getDueDate() != null) existing.setDueDate(data.getDueDate());
        if (data.getFeedback() != null) existing.setFeedback(data.getFeedback());
        if (data.getScore() != null) existing.setScore(data.getScore());
        if (data.getMaxScore() != null) existing.setMaxScore(data.getMaxScore());

        return taskRepository.save(existing);
    }

    @Transactional
    public void delete(String id) {
        taskRepository.deleteById(id);
    }

    // ─── Task Submission ────────────────────────────────────

    @Transactional
    public Task submitTask(String taskId, String submissionUrl, String submissionText) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.setSubmissionUrl(submissionUrl);
        task.setSubmissionText(submissionText);
        task.setSubmittedAt(LocalDateTime.now());
        task.setStatus(Task.TaskStatus.SUBMITTED);

        return taskRepository.save(task);
    }

    @Transactional
    public Task reviewTask(String taskId, String feedback, Integer score, boolean completed) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        task.setFeedback(feedback);
        if (score != null) task.setScore(score);
        task.setStatus(completed ? Task.TaskStatus.COMPLETED : Task.TaskStatus.REVIEWED);

        return taskRepository.save(task);
    }

    // ─── Bulk Assignment ────────────────────────────────────

    @Transactional
    public List<Task> assignToMultipleUsers(List<String> userIds, String title, String description,
                                             Task.TaskType taskType, String relatedEntityType,
                                             String relatedEntityId, String assignedBy) {
        List<Task> tasks = new ArrayList<>();
        for (String userId : userIds) {
            Task task = new Task();
            task.setUserId(userId);
            task.setTitle(title);
            task.setDescription(description);
            task.setTaskType(taskType);
            task.setRelatedEntityType(relatedEntityType);
            task.setRelatedEntityId(relatedEntityId);
            task.setAssignedBy(assignedBy);
            task.setStatus(Task.TaskStatus.PENDING);
            tasks.add(taskRepository.save(task));
        }
        return tasks;
    }

    // ─── Stats ────────────────────────────────────────────

    public Map<String, Object> getUserTaskStats(String userId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", taskRepository.findByUserId(userId).size());
        stats.put("pending", taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.PENDING));
        stats.put("submitted", taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.SUBMITTED));
        stats.put("completed", taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.COMPLETED));
        return stats;
    }
}
