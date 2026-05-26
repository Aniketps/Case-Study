package com.ticketqueue.backend.services;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.ticketqueue.backend.models.UserModel;
import com.ticketqueue.backend.repositories.UserRepo;
import com.ticketqueue.backend.utils.JwtUtil;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private JwtUtil jwtUtil;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Map<String, Object> createNewUser(UserModel user) {
        return userRepo.createNewUser(user);
    }

    public Map<String, Object> userLogin(String userName, String password) {
        Map<String, Object> response = new HashMap<>();

        // Fetch user by username
        Map<String, Object> result = userRepo.getUserByUsername(userName);

        if (result.containsKey("error")) {
            response.put("error", "Invalid username or password");
            response.put("status", 401);
            return response;
        }

        Map<String, Object> user = (Map<String, Object>) result.get("data");
        String hashedPassword = (String) user.get("PASSWORD");
        String role = (String) user.getOrDefault("ROLE", "USER");

        // Verify password
        if (!passwordEncoder.matches(password, hashedPassword)) {
            response.put("error", "Invalid username or password");
            response.put("status", 401);
            return response;
        }

        String token = jwtUtil.generateToken(userName, role);

        Map<String, Object> data = new HashMap<>();
        data.put("token", token);
        data.put("userId", user.get("USERID"));
        data.put("userName", userName);
        data.put("role", role);

        response.put("data", data);
        response.put("msg", "Login successful");
        return response;
    }

    public Map<String, Object> getAllUsers(int page) {
        if (page < 1)
            page = 1;
        return userRepo.getAllUsers(page);
    }

    public Map<String, Object> getUserById(String userId) {
        return userRepo.getUserById(userId);
    }

    public Map<String, Object> getUserByUsername(String userName) {
        return userRepo.getUserByUsername(userName);
    }

    public Map<String, Object> updateUserById(String userId, UserModel user) {
        return userRepo.updateUserById(userId, user);
    }

    public Map<String, Object> deleteUserById(String userId) {
        return userRepo.deleteUserById(userId);
    }

    public Map<String, Object> getAllCanceledTickets(String userId, int page) {
        if (page < 1)
            page = 1;
        return userRepo.getAllCanceledTickets(userId, page);
    }

    public Map<String, Object> getCanceledTicketById(String cancelId) {
        return userRepo.getCanceledTicketById(cancelId);
    }

    public Map<String, Object> getAllRequestedTickets(String userId, int page) {
        if (page < 1)
            page = 1;
        return userRepo.getAllRequestedTickets(userId, page);
    }

    public Map<String, Object> getRequestedTicketById(String requestId) {
        return userRepo.getRequestedTicketById(requestId);
    }
}
