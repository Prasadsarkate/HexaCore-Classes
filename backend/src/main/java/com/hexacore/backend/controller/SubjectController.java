package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Subject;
import com.hexacore.backend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
 // Required CORS Configuration
@RequiredArgsConstructor
public class SubjectController {

    private final SubjectService subjectService;

    @GetMapping
    public ResponseEntity<List<Subject>> getAllActiveSubjects() {
        return ResponseEntity.ok(subjectService.getAllActiveSubjects());
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Subject>> getAllSubjects() {
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Subject> getSubjectById(@PathVariable("id") String id) {
        return subjectService.getSubjectById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> createSubject(@RequestBody Subject subject) {
        return ResponseEntity.ok(subjectService.createSubject(subject));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> updateSubject(@PathVariable("id") String id, @RequestBody Subject subject) {
        try {
            return ResponseEntity.ok(subjectService.updateSubject(id, subject));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/toggle-bundle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> toggleBundle(@PathVariable("id") String id) {
        return subjectService.getSubjectById(id).map(subject -> {
            subject.setShowAsCourse(!subject.isShowAsCourse());
            return ResponseEntity.ok(subjectService.createSubject(subject));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/toggle-certificate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> toggleCertificate(@PathVariable("id") String id) {
        return subjectService.getSubjectById(id).map(subject -> {
            subject.setHasCertificate(!subject.isHasCertificate());
            return ResponseEntity.ok(subjectService.createSubject(subject));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSubject(@PathVariable("id") String id) {
        subjectService.deleteSubject(id);
        return ResponseEntity.noContent().build();
    }
}
