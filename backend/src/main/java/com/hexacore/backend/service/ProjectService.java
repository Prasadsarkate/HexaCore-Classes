package com.hexacore.backend.service;

import com.hexacore.backend.entity.Project;
import com.hexacore.backend.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository repository;

    public ProjectService(ProjectRepository repository) {
        this.repository = repository;
    }

    public List<Project> getAllProjects() {
        return repository.findAll();
    }

    public Project getProjectById(String id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

    public Project createProject(Project project) {
        return repository.save(project);
    }

    public Project updateProject(String id, Project updated) {
        Project existing = getProjectById(id);
        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setTechStack(updated.getTechStack());
        existing.setDifficulty(updated.getDifficulty());
        existing.setSourceCodeUrl(updated.getSourceCodeUrl());
        existing.setLiveDemoUrl(updated.getLiveDemoUrl());
        existing.setThumbnailUrl(updated.getThumbnailUrl());
        existing.setIsPremium(updated.getIsPremium());
        return repository.save(existing);
    }

    public void deleteProject(String id) {
        repository.deleteById(id);
    }
}
