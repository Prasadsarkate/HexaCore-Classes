package com.hexacore.backend.service;

import com.hexacore.backend.dto.YoutubePlaylistImportRequest;
import com.hexacore.backend.dto.YoutubePlaylistImportResponse;

public interface YoutubeImportService {
    YoutubePlaylistImportResponse importPlaylist(YoutubePlaylistImportRequest request);
}
