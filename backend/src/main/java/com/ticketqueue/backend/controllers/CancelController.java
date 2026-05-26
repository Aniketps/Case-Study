package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.ticketqueue.backend.models.CancelRequestModel;
import com.ticketqueue.backend.services.CancelService;

@RestController
@RequestMapping("/api/v1/cancel")
public class CancelController {

    @Autowired
    private CancelService cancelService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> createCancelRequest(
            @RequestBody CancelRequestModel cancel) {
        Map<String, Object> response = cancelService.createCancelRequest(cancel);
        if (response.containsKey("error")) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{cancelId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> getCancelRequestById(
            @PathVariable String cancelId) {
        Map<String, Object> response = cancelService.getCancelRequestById(cancelId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{cancelId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> updateCancelStatus(
            @PathVariable String cancelId,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status field is required."));
        }
        Map<String, Object> response = cancelService.updateCancelStatus(cancelId, status.toLowerCase());
        if (response.containsKey("error")) {
            int statusCode = response.get("status") instanceof Integer
                    ? (Integer) response.get("status") : 400;
            return ResponseEntity.status(statusCode).body(response);
        }
        return ResponseEntity.ok(response);
    }
}
