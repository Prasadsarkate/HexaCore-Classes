package com.hexacore.backend.dto;

import lombok.Data;

@Data
public class YoutubePlaylistImportRequest {
    private String playlist_id;
    private String playlist_url;
}
