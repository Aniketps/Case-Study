package com.ticketqueue.backend.services;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ticketqueue.backend.models.MovieModel;
import com.ticketqueue.backend.repositories.MovieRepo;

@Service
public class MovieService {

    @Autowired
    private MovieRepo movieRepo;

    public Map<String, Object> createMovie(MovieModel movie) {
        return movieRepo.createMovie(movie);
    }

    public Map<String, Object> getAllMovies(int page) {
        if (page < 1) page = 1;
        return movieRepo.getAllMovies(page);
    }

    public Map<String, Object> getMovieById(String movieId) {
        return movieRepo.getMovieById(movieId);
    }

    public Map<String, Object> updateMovieById(String movieId, MovieModel movie) {
        return movieRepo.updateMovieById(movieId, movie);
    }

    public Map<String, Object> deleteMovieById(String movieId) {
        return movieRepo.deleteMovieById(movieId);
    }
}
