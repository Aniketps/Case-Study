package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ticketqueue.backend.models.TheaterModel;
import com.ticketqueue.backend.services.TheaterService;

@RestController
@RequestMapping("/api/v1/theaters")
public class TheaterController {

    @Autowired
    private TheaterService theaterService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createTheater(@RequestBody TheaterModel theater) {
        Map<String, Object> response = theaterService.createTheater(theater);
        if (response.containsKey("error")) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllTheaters(
            @RequestParam(defaultValue = "1") int page) {
        Map<String, Object> response = theaterService.getAllTheaters(page);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{theaterId}")
    public ResponseEntity<Map<String, Object>> getTheaterById(@PathVariable String theaterId) {
        Map<String, Object> response = theaterService.getTheaterById(theaterId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{theaterId}")
    public ResponseEntity<Map<String, Object>> updateTheaterById(
            @PathVariable String theaterId,
            @RequestBody TheaterModel theater) {
        Map<String, Object> response = theaterService.updateTheaterById(theaterId, theater);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{theaterId}")
    public ResponseEntity<Map<String, Object>> deleteTheaterById(@PathVariable String theaterId) {
        Map<String, Object> response = theaterService.deleteTheaterById(theaterId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }
}
