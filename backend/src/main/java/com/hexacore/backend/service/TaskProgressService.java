package com.hexacore.backend.service;

import lombok.Getter;
import lombok.Setter;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TaskProgressService {

    private final Map<String, TaskProgress> taskProgressMap = new ConcurrentHashMap<>();

    @Getter
    @Setter
    public static class TaskProgress {
        private String taskId;
        private int total;
        private int current;
        private String status;
        private boolean completed;
        private String error;

        public TaskProgress(String taskId, int total) {
            this.taskId = taskId;
            this.total = total;
            this.current = 0;
            this.status = "Initializing...";
            this.completed = false;
        }
    }

    public String createTask(int total) {
        String taskId = UUID.randomUUID().toString();
        taskProgressMap.put(taskId, new TaskProgress(taskId, total));
        return taskId;
    }

    public void updateProgress(String taskId, int current, String status) {
        TaskProgress progress = taskProgressMap.get(taskId);
        if (progress != null) {
            progress.setCurrent(current);
            progress.setStatus(status);
            if (current >= progress.getTotal()) {
                progress.setCompleted(true);
            }
        }
    }

    public void markAsFailed(String taskId, String error) {
        TaskProgress progress = taskProgressMap.get(taskId);
        if (progress != null) {
            progress.setStatus("Failed");
            progress.setError(error);
            progress.setCompleted(true);
        }
    }

    public TaskProgress getProgress(String taskId) {
        return taskProgressMap.get(taskId);
    }

    public void removeTask(String taskId) {
        taskProgressMap.remove(taskId);
    }
}
