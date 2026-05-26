package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ticketqueue.backend.models.UserModel;
import com.ticketqueue.backend.services.UserService;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @Autowired
    private UserService userService;

    /**
     * POST /api/v1/users/login
     *
     * Credentials arrive as request headers:
     *   userName: <contactNo or username>
     *   password: <plain-text password>
     *
     * The @RequestAttribute annotation reads values that were set on the
     * HttpServletRequest attributes object. Spring Security's JwtFilter
     * does NOT interfere with login — SecurityConfig permits this endpoint.
     *
     * Response (on success):
     * {
     *   "data": {
     *     "token":    "<JWT>",
     *     "userId":   123,
     *     "userName": "9876543210",
     *     "role":     "USER"
     *   },
     *   "msg": "Login successful"
     * }
     */
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> userLogin(
            @RequestHeader String userName,
            @RequestHeader String password) {
        System.out.println(userName+"|"+password);
        Map<String, Object> response = userService.userLogin(userName, password);
        if (response.containsKey("error")) {
            return ResponseEntity.status(401).body(response);
        }
        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/v1/users
     * Body: { firstName, lastName, contactNo, city, state, password }
     * Password is BCrypt-hashed by UserService before storage.
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody UserModel user) {
        Map<String, Object> response = userService.createNewUser(user);
        if (response.containsKey("error")) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllUsers(
            @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(userService.getAllUsers(page));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable String userId) {
        Map<String, Object> response = userService.getUserById(userId);
        if (response.containsKey("error"))
            return ResponseEntity.status(404).body(response);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> updateUserById(
            @PathVariable String userId,
            @RequestBody UserModel user) {
        Map<String, Object> response = userService.updateUserById(userId, user);
        if (response.containsKey("error"))
            return ResponseEntity.status(404).body(response);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> deleteUserById(@PathVariable String userId) {
        Map<String, Object> response = userService.deleteUserById(userId);
        if (response.containsKey("error"))
            return ResponseEntity.status(404).body(response);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/tickets/canceled")
    public ResponseEntity<Map<String, Object>> getAllCanceledTickets(
            @PathVariable String userId,
            @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(userService.getAllCanceledTickets(userId, page));
    }

    @GetMapping("/tickets/canceled/{cancelId}")
    public ResponseEntity<Map<String, Object>> getCanceledTicketById(
            @PathVariable String cancelId) {
        Map<String, Object> response = userService.getCanceledTicketById(cancelId);
        if (response.containsKey("error"))
            return ResponseEntity.status(404).body(response);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/tickets/requested")
    public ResponseEntity<Map<String, Object>> getAllRequestedTickets(
            @PathVariable String userId,
            @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(userService.getAllRequestedTickets(userId, page));
    }

    @GetMapping("/tickets/requested/{requestId}")
    public ResponseEntity<Map<String, Object>> getRequestedTicketById(
            @PathVariable String requestId) {
        Map<String, Object> response = userService.getRequestedTicketById(requestId);
        if (response.containsKey("error"))
            return ResponseEntity.status(404).body(response);
        return ResponseEntity.ok(response);
    }
}
