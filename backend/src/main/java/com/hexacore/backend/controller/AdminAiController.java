package com.hexacore.backend.controller;

import com.hexacore.backend.entity.AiConfig;
import com.hexacore.backend.repository.AiConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai-configs")

@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminAiController {

    private final AiConfigRepository aiConfigRepository;

    @GetMapping
    public List<AiConfig> getAllConfigs() {
        return aiConfigRepository.findAll();
    }

    @PostMapping
    public AiConfig createConfig(@RequestBody AiConfig config) {
        return aiConfigRepository.save(config);
    }

    @PutMapping("/{id}")
    public AiConfig updateConfig(@PathVariable(name = "id") String id, @RequestBody AiConfig updatedConfig) {
        return aiConfigRepository.findById(id).map(config -> {
            config.setApiKey(updatedConfig.getApiKey());
            config.setTaskType(updatedConfig.getTaskType());
            config.setIsActive(updatedConfig.getIsActive());
            config.setProvider(updatedConfig.getProvider());
            return aiConfigRepository.save(config);
        }).orElseThrow(() -> new RuntimeException("AI Config not found"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteConfig(@PathVariable(name = "id") String id) {
        aiConfigRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "AI Configuration deleted successfully"));
    }
}
