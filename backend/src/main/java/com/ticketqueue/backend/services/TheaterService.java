package com.ticketqueue.backend.services;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ticketqueue.backend.models.TheaterModel;
import com.ticketqueue.backend.repositories.TheaterRepo;

@Service
public class TheaterService {

    @Autowired
    private TheaterRepo theaterRepo;

    public Map<String, Object> createTheater(TheaterModel theater) {
        return theaterRepo.createTheater(theater);
    }

    public Map<String, Object> getAllTheaters(int page) {
        if (page < 1) page = 1;
        return theaterRepo.getAllTheaters(page);
    }

    public Map<String, Object> getTheaterById(String theaterId) {
        return theaterRepo.getTheaterById(theaterId);
    }

    public Map<String, Object> updateTheaterById(String theaterId, TheaterModel theater) {
        return theaterRepo.updateTheaterById(theaterId, theater);
    }

    public Map<String, Object> deleteTheaterById(String theaterId) {
        return theaterRepo.deleteTheaterById(theaterId);
    }
}
