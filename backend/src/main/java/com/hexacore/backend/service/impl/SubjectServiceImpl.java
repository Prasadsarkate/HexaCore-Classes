package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Subject;
import com.hexacore.backend.repository.SubjectRepository;
import com.hexacore.backend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository subjectRepository;

    @Override
    public Subject createSubject(Subject subject) {
        return subjectRepository.save(subject);
    }

    @Override
    public Optional<Subject> getSubjectById(String id) {
        return subjectRepository.findById(id);
    }

    @Override
    public List<Subject> getAllActiveSubjects() {
        return subjectRepository.findByIsActiveTrue();
    }

    @Override
    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    @Override
    public Subject updateSubject(String id, Subject subjectDetails) {
        return subjectRepository.findById(id).map(subject -> {
            subject.setName(subjectDetails.getName());
            subject.setDescription(subjectDetails.getDescription());
            subject.setIcon(subjectDetails.getIcon());
            subject.setColor(subjectDetails.getColor());
            subject.setIsActive(subjectDetails.getIsActive());
            if (subjectDetails.getImageUrl() != null) {
                subject.setImageUrl(subjectDetails.getImageUrl());
            }
            return subjectRepository.save(subject);
        }).orElseThrow(() -> new RuntimeException("Subject not found with id " + id));
    }

    @Override
    public void deleteSubject(String id) {
        subjectRepository.deleteById(id);
    }
}
