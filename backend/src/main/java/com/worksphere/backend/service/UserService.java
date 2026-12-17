package com.worksphere.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.worksphere.backend.entity.User;
import com.worksphere.backend.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Register a new user
    public void registerUser(User user) {

        if (user.getFirstName() == null
                || user.getFirstName().isBlank()
                || user.getLastName() == null
                || user.getLastName().isBlank()
                || user.getUsername() == null
                || user.getUsername().isBlank()
                || user.getPassword() == null
                || user.getPassword().length() < 8) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Complete all fields and use a password of at least 8 characters");
        }

        user.setUsername(user.getUsername().trim());

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists");
        }

        user.setId(null);

        user.setPassword(
                passwordEncoder.encode(user.getPassword()));

        userRepository.save(user);
    }
}