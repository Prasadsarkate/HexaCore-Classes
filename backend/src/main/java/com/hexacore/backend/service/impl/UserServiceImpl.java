package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public User registerUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email is already registered.");
        }
        // In Step 6 we will encode the password here before saving
        return userRepository.save(user);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public Optional<User> findById(String id) {
        return userRepository.findById(id);
    }

    @Override
    public User updateUser(String id, User userDetails) {
        return userRepository.findById(id).map(user -> {
            if (userDetails.getFullName() != null)
                user.setFullName(userDetails.getFullName());
            if (userDetails.getUsername() != null)
                user.setUsername(userDetails.getUsername());
            if (userDetails.getPhone() != null)
                user.setPhone(userDetails.getPhone());
            if (userDetails.getBio() != null)
                user.setBio(userDetails.getBio());
            if (userDetails.getAvatarUrl() != null)
                user.setAvatarUrl(userDetails.getAvatarUrl());
            // Add other fields to update
            return userRepository.save(user);
        }).orElseThrow(() -> new RuntimeException("User not found with id " + id));
    }

    @Override
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
