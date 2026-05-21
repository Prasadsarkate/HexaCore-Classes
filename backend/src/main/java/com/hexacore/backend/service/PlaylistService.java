package com.hexacore.backend.service;

import com.hexacore.backend.entity.Playlist;
import com.hexacore.backend.entity.User;

import java.util.List;
import java.util.Optional;

public interface PlaylistService {
    Playlist createPlaylist(Playlist playlist);

    Playlist createPlaylistManaged(Playlist playlist, User actor);

    void assertUserCanManagePlaylist(User actor, String playlistId);

    Optional<Playlist> getPlaylistById(String id);

    List<Playlist> getPlaylistsBySubject(String subjectId);

    List<Playlist> getAllActivePlaylists();

    Playlist updatePlaylist(String id, Playlist playlistDetails);

    Playlist updatePlaylistManaged(String id, Playlist playlistDetails, User actor);

    void deletePlaylist(String id);

    void deletePlaylistManaged(String id, User actor);
}
