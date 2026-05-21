package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Credit;
import com.hexacore.backend.repository.CreditRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/credits")

@RequiredArgsConstructor
public class CreditController {

    private final CreditRepository creditRepository;

    @GetMapping
    public ResponseEntity<List<Credit>> getAllCredits() {
        return ResponseEntity.ok(creditRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping
    public ResponseEntity<Credit> createCredit(@RequestBody Credit credit) {
        Credit savedCredit = creditRepository.save(credit);
        return ResponseEntity.ok(savedCredit);
    }

    @PutMapping
    public ResponseEntity<?> updateCredit(@RequestParam("id") String id, @RequestBody Credit request) {
        Optional<Credit> optionalCredit = creditRepository.findById(id);
        if (optionalCredit.isPresent()) {
            Credit credit = optionalCredit.get();
            if (request.getName() != null)
                credit.setName(request.getName());
            if (request.getType() != null)
                credit.setType(request.getType());
            if (request.getLogoUrl() != null)
                credit.setLogoUrl(request.getLogoUrl());
            if (request.getDescription() != null)
                credit.setDescription(request.getDescription());
            if (request.getCourseCount() != null)
                credit.setCourseCount(request.getCourseCount());
            if (request.getLinkUrl() != null)
                credit.setLinkUrl(request.getLinkUrl());
            if (request.getBadgeText() != null)
                credit.setBadgeText(request.getBadgeText());
            if (request.getColorTheme() != null)
                credit.setColorTheme(request.getColorTheme());

            creditRepository.save(credit);
            return ResponseEntity.ok(credit);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping
    public ResponseEntity<?> deleteCredit(@RequestParam("id") String id) {
        if (creditRepository.existsById(id)) {
            creditRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Credit deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}
