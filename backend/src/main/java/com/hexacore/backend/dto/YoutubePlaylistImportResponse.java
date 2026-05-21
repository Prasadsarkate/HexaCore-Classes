package com.hexacore.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class YoutubePlaylistImportResponse {
    private int imported_count;
    private String message;
    private List<String> errors;
}
