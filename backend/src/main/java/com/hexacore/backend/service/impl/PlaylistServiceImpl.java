package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.PlaylistRepository;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.repository.VideoRepository;
import com.hexacore.backend.repository.PdfRepository;
import com.hexacore.backend.repository.VideoProgressRepository;
import com.hexacore.backend.repository.BookmarkRepository;
import com.hexacore.backend.repository.CertificateRepository;
import com.hexacore.backend.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class PlaylistServiceImpl implements PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final PdfRepository pdfRepository;
    private final VideoProgressRepository videoProgressRepository;
    private final BookmarkRepository bookmarkRepository;
    private final CertificateRepository certificateRepository;

    private void assertCanManagePlaylist(User actor, Playlist playlist) {
        if (actor.getRole() == User.Role.super_admin) {
            return;
        }
        if (actor.getRole() == User.Role.admin) {
            // ── Lock check: admin cannot modify locked courses ──
            if (Boolean.TRUE.equals(playlist.getIsLocked())) {
                throw new AccessDeniedException(
                    "This course is locked by Super Admin and cannot be modified. Contact Super Admin to unlock.");
            }
            if (playlist.getOwner() == null) {
                throw new AccessDeniedException("Only Super Admin can manage platform-owned playlists.");
            }
            if (!playlist.getOwner().getId().equals(actor.getId())) {
                throw new AccessDeniedException("You can only manage your own playlists.");
            }
            return;
        }
        throw new AccessDeniedException("Not allowed.");
    }

    @Override
    public void assertUserCanManagePlaylist(User actor, String playlistId) {
        Playlist p = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        assertCanManagePlaylist(actor, p);
    }

    @Override
    public Playlist createPlaylist(Playlist playlist) {
        return playlistRepository.save(playlist);
    }

    @Override
    public Playlist createPlaylistManaged(Playlist incoming, User actor) {
        incoming.setHasCertificate(true);
        if (actor.getRole() == User.Role.admin) {
            incoming.setOwner(actor);
            if (incoming.getCourseType() == null) {
                incoming.setCourseType(Playlist.CourseType.free);
            }
            if (incoming.getCourseType() == Playlist.CourseType.free) {
                incoming.setPrice(0.0);
            }
        } else if (actor.getRole() == User.Role.super_admin) {
            if (incoming.getOwner() != null && incoming.getOwner().getId() != null) {
                User resolved = userRepository.findById(incoming.getOwner().getId())
                        .orElseThrow(() -> new RuntimeException("owner_user_id not found"));
                incoming.setOwner(resolved);
            } else {
                incoming.setOwner(null);
            }
        } else {
            throw new AccessDeniedException("Only instructors and super admins can create playlists.");
        }
        return playlistRepository.save(incoming);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Playlist> getPlaylistById(String id) {
        Optional<Playlist> playlistOpt = playlistRepository.findById(id);
        playlistOpt.ifPresent(playlist -> {
            long enrolledCount = videoProgressRepository.countDistinctUsersByPlaylistId(id);
            long ratingsCount = bookmarkRepository.countByPlaylistId(id);
            playlist.setEnrolledCount((int) enrolledCount);
            playlist.setRatingsCount((int) ratingsCount);
        });
        return playlistOpt;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Playlist> getPlaylistsBySubject(String subjectId) {
        return playlistRepository.findBySubjectIdOrderByOrderIndexAsc(subjectId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Playlist> getAllActivePlaylists() {
        return playlistRepository.findByIsActiveTrueOrderByOrderIndexAsc();
    }

    @Override
    public Playlist updatePlaylist(String id, Playlist playlistDetails) {
        return playlistRepository.findById(id).map(playlist -> {
            if (playlistDetails.getTitle() != null)
                playlist.setTitle(playlistDetails.getTitle());
            if (playlistDetails.getDescription() != null)
                playlist.setDescription(playlistDetails.getDescription());
            if (playlistDetails.getThumbnailUrl() != null)
                playlist.setThumbnailUrl(playlistDetails.getThumbnailUrl());
            if (playlistDetails.getSubject() != null)
                playlist.setSubject(playlistDetails.getSubject());
            if (playlistDetails.getIsActive() != null)
                playlist.setIsActive(playlistDetails.getIsActive());
            if (playlistDetails.getOrderIndex() != null)
                playlist.setOrderIndex(playlistDetails.getOrderIndex());
            if (playlistDetails.getPrice() != null)
                playlist.setPrice(playlistDetails.getPrice());
            if (playlistDetails.getCourseType() != null)
                playlist.setCourseType(playlistDetails.getCourseType());
            if (playlistDetails.getLinkedInternshipId() != null)
                playlist.setLinkedInternshipId(playlistDetails.getLinkedInternshipId());
            if (playlistDetails.getComboPrice() != null)
                playlist.setComboPrice(playlistDetails.getComboPrice());
            playlist.setHasCertificate(true);
            return playlistRepository.save(playlist);
        }).orElseThrow(() -> new RuntimeException("Playlist not found with id " + id));
    }

    @Override
    public Playlist updatePlaylistManaged(String id, Playlist details, User actor) {
        return playlistRepository.findById(id).map(playlist -> {
            assertCanManagePlaylist(actor, playlist);
            boolean isSuper = actor.getRole() == User.Role.super_admin;

            if (details.getTitle() != null)
                playlist.setTitle(details.getTitle());
            if (details.getDescription() != null)
                playlist.setDescription(details.getDescription());
            if (details.getThumbnailUrl() != null)
                playlist.setThumbnailUrl(details.getThumbnailUrl());
            if (details.getSubject() != null)
                playlist.setSubject(details.getSubject());
            if (details.getIsActive() != null)
                playlist.setIsActive(details.getIsActive());
            if (details.getOrderIndex() != null)
                playlist.setOrderIndex(details.getOrderIndex());
            if (details.getPrice() != null)
                playlist.setPrice(details.getPrice());
            if (details.getCourseType() != null)
                playlist.setCourseType(details.getCourseType());
            if (details.getLinkedInternshipId() != null)
                playlist.setLinkedInternshipId(details.getLinkedInternshipId());
            if (details.getComboPrice() != null)
                playlist.setComboPrice(details.getComboPrice());

            if (isSuper && details.getOwner() != null && details.getOwner().getId() != null) {
                userRepository.findById(details.getOwner().getId()).ifPresent(playlist::setOwner);
            }

            if (playlist.getCourseType() == Playlist.CourseType.free) {
                playlist.setPrice(0.0);
            }
            
            playlist.setHasCertificate(true);

            return playlistRepository.save(playlist);
        }).orElseThrow(() -> new RuntimeException("Playlist not found with id " + id));
    }

    @Override
    @Transactional
    public void deletePlaylist(String id) {
        certificateRepository.deleteByPlaylistId(id);
        videoProgressRepository.deleteByPlaylistId(id);
        videoRepository.deleteByPlaylistId(id);
        pdfRepository.deleteByPlaylistId(id);
        bookmarkRepository.deleteByPlaylistId(id);

        playlistRepository.deleteById(id);
    }

    @Override
    public void deletePlaylistManaged(String id, User actor) {
        Playlist p = playlistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Playlist not found with id " + id));
        assertCanManagePlaylist(actor, p);
        deletePlaylist(id);
    }
}
