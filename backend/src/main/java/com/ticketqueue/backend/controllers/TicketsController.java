package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ticketqueue.backend.services.TicketOrchestrationService;

@RestController
@RequestMapping("/api/v1/tickets")
public class TicketsController {

    @Autowired
    private TicketOrchestrationService orchestration;

    @PostMapping("/pay")
    public ResponseEntity<Map<String, Object>> completePayment(
            @RequestBody Map<String, String> body) {
                System.out.println("Called payment");
        String requestId = body.get("requestId");
        String cancelId = body.get("cancelId");

        Map<String, Object> result = orchestration.onPaymentSuccess(requestId, cancelId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/offer")
    public ResponseEntity<Map<String, Object>> getCurrentOffer(
            @RequestParam String movieId) {
                System.out.println("Called offer");
        Map<String, Object> result = orchestration.getCurrentOffer(movieId);
        return ResponseEntity.ok(result);
    }
}
