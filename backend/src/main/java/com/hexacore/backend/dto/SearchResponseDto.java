package com.hexacore.backend.dto;

import lombok.Data;

@Data
public class SearchResponseDto {
    private Object videos;
    private Object playlists;
    private Object pdfs;
}
