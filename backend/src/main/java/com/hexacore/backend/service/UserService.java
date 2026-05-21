package com.hexacore.backend.service;

import com.hexacore.backend.entity.User;

import java.util.List;
import java.util.Optional;

public interface UserService {
    User registerUser(User user);

    Optional<User> findByEmail(String email);

    Optional<User> findById(String id);

    User updateUser(String id, User userDetails);

    boolean existsByEmail(String email);

    List<User> getAllUsers();
}
