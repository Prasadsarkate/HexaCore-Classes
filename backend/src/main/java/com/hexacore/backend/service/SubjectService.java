package com.hexacore.backend.service;

import com.hexacore.backend.entity.Subject;

import java.util.List;
import java.util.Optional;

public interface SubjectService {
    Subject createSubject(Subject subject);

    Optional<Subject> getSubjectById(String id);

    List<Subject> getAllActiveSubjects();

    List<Subject> getAllSubjects();

    Subject updateSubject(String id, Subject subjectDetails);

    void deleteSubject(String id);
}
