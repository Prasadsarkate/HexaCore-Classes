package com.hexacore.backend.controller;

import com.hexacore.backend.entity.LiveClass;
import com.hexacore.backend.service.LiveClassService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/live-classes")

@RequiredArgsConstructor
public class LiveClassController {
    private final LiveClassService liveClassService;

    @GetMapping
    public ResponseEntity<List<LiveClass>> getLiveClasses(@RequestParam(value = "status", required = false) String status) {
        return ResponseEntity.ok(liveClassService.getLiveClasses(status));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LiveClass> createLiveClass(@RequestBody LiveClass liveClass) {
        return ResponseEntity.ok(liveClassService.createLiveClass(liveClass));
    }
}
