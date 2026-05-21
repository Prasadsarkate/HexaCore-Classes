package com.hexacore.backend.service;

import com.hexacore.backend.entity.Video;

import java.util.List;
import java.util.Optional;

public interface VideoService {
    Video createVideo(Video video);

    Optional<Video> getVideoById(String id);

    List<Video> getVideosByPlaylist(String playlistId);

    List<Video> getVideosBySubject(String subjectId);

    List<Video> getFeaturedVideos();

    List<Video> getAllVideos();

    Video updateVideo(String id, Video videoDetails);

    void deleteVideo(String id);
}
