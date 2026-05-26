package com.ticketqueue.backend.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ticketqueue.backend.models.MovieModel;
import com.ticketqueue.backend.services.MovieService;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {

    @Autowired
    private MovieService movieService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createMovie(@RequestBody MovieModel movie) {
        Map<String, Object> response = movieService.createMovie(movie);
        if (response.containsKey("error")) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllMovies(
            @RequestParam(defaultValue = "1") int page) {
        Map<String, Object> response = movieService.getAllMovies(page);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{movieId}")
    public ResponseEntity<Map<String, Object>> getMovieById(@PathVariable String movieId) {
        Map<String, Object> response = movieService.getMovieById(movieId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{movieId}")
    public ResponseEntity<Map<String, Object>> updateMovieById(
            @PathVariable String movieId,
            @RequestBody MovieModel movie) {
        Map<String, Object> response = movieService.updateMovieById(movieId, movie);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{movieId}")
    public ResponseEntity<Map<String, Object>> deleteMovieById(@PathVariable String movieId) {
        Map<String, Object> response = movieService.deleteMovieById(movieId);
        if (response.containsKey("error")) {
            return ResponseEntity.status(404).body(response);
        }
        return ResponseEntity.ok(response);
    }
}
