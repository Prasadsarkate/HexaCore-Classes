package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Video;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class VideoServiceImpl implements VideoService {

    private final VideoRepository videoRepository;

    @Override
    public Video createVideo(Video video) {
        return videoRepository.save(video);
    }

    @Override
    public Optional<Video> getVideoById(String id) {
        return videoRepository.findById(id);
    }

    @Override
    public List<Video> getVideosByPlaylist(String playlistId) {
        return videoRepository.findByPlaylistIdOrderByOrderIndexAsc(playlistId);
    }

    @Override
    public List<Video> getVideosBySubject(String subjectId) {
        return videoRepository.findBySubjectIdOrderByOrderIndexAsc(subjectId);
    }

    @Override
    public List<Video> getFeaturedVideos() {
        return videoRepository.findByIsFeaturedTrueOrderByCreatedAtDesc();
    }

    @Override
    public List<Video> getAllVideos() {
        return videoRepository.findAll();
    }

    @Override
    public Video updateVideo(String id, Video videoDetails) {
        return videoRepository.findById(id).map(video -> {
            video.setTitle(videoDetails.getTitle());
            video.setDescription(videoDetails.getDescription());
            video.setThumbnailUrl(videoDetails.getThumbnailUrl());
            video.setVideoUrl(videoDetails.getVideoUrl());
            if (videoDetails.getDuration() != null)
                video.setDuration(videoDetails.getDuration());
            if (videoDetails.getIsFeatured() != null)
                video.setIsFeatured(videoDetails.getIsFeatured());
            if (videoDetails.getOrderIndex() != null)
                video.setOrderIndex(videoDetails.getOrderIndex());
            if (videoDetails.getPlaylist() != null)
                video.setPlaylist(videoDetails.getPlaylist());
            if (videoDetails.getSubject() != null)
                video.setSubject(videoDetails.getSubject());
            return videoRepository.save(video);
        }).orElseThrow(() -> new RuntimeException("Video not found with id " + id));
    }

    @Override
    public void deleteVideo(String id) {
        videoRepository.deleteById(id);
    }
}
