package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ticketqueue.backend.models.RequestQueueModel;
import com.ticketqueue.backend.services.RequestService;

@RestController
@RequestMapping("/api/v1/request")
public class RequestController {

    @Autowired
    private RequestService requestService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createRequest(@RequestBody RequestQueueModel request) {
        Map<String, Object> response = requestService.createRequest(request);
        if (response.containsKey("error")) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{requestId}")
    public ResponseEntity<Map<String, Object>> getRequestById(@PathVariable String requestId) {
        Map<String, Object> response = requestService.getRequestById(requestId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{requestId}")
    public ResponseEntity<Map<String, Object>> updateRequestStatus(
            @PathVariable String requestId,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status field is required."));
        }
        Map<String, Object> response = requestService.updateRequestStatus(requestId, status.toLowerCase());
        if (response.containsKey("error")) {
            int statusCode = response.get("status") instanceof Integer
                    ? (Integer) response.get("status") : 400;
            return ResponseEntity.status(statusCode).body(response);
        }
        return ResponseEntity.ok(response);
    }
}
