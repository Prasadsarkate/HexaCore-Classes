package com.hexacore.backend.controller;

import com.hexacore.backend.dto.SearchResponseDto;
import com.hexacore.backend.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/search")

@RequiredArgsConstructor
public class SearchController {
    private final SearchService searchService;

    @GetMapping
    public ResponseEntity<SearchResponseDto> search(@RequestParam(value = "q", defaultValue = "") String q) {
        return ResponseEntity.ok(searchService.search(q));
    }
}
