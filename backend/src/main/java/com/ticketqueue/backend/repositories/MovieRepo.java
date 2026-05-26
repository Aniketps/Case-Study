package com.ticketqueue.backend.repositories;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import com.ticketqueue.backend.models.MovieModel;

@Repository
public class MovieRepo {

    private static final int PAGE_SIZE = 10;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public Map<String, Object> createMovie(MovieModel movie) {

        Map<String, Object> response = new HashMap<>();

        try {

            Instant instant = Instant.parse(movie.getMovieDate());

            LocalDate movieDate = instant
                    .atZone(ZoneId.systemDefault())
                    .toLocalDate();

            LocalTime movieTime = instant
                    .atZone(ZoneId.systemDefault())
                    .toLocalTime()
                    .withNano(0);

            String sql = """
                    INSERT INTO MOVIE
                    (MOVIENAME, MOVIEDATE, MOVIETIME, TICKETPRICE, POSTERURL, DATEOFCREATION, THEATERID)
                    VALUES (?, ?, ?, ?, ?, NOW(), ?)
                    """;

            int result = jdbcTemplate.update(
                    sql,
                    movie.getMovieName(),
                    movieDate,
                    movieTime,
                    movie.getTicketPrice(),
                    movie.getPosterUrl(),
                    movie.getTheaterId());

            if (result > 0) {

                String fetchSql = """
                        SELECT MOVIEID FROM MOVIE
                        WHERE MOVIENAME = ? AND THEATERID = ?
                        ORDER BY DATEOFCREATION DESC LIMIT 1
                        """;

                String movieId = jdbcTemplate.queryForObject(
                        fetchSql,
                        String.class,
                        movie.getMovieName(),
                        movie.getTheaterId());

                Map<String, Object> data = new HashMap<>();
                data.put("movieId", movieId);
                data.put("movieName", movie.getMovieName());
                data.put("movieDate", movieDate);
                data.put("movieTime", movieTime);
                data.put("ticketPrice", movie.getTicketPrice());
                data.put("posterUrl", movie.getPosterUrl());
                data.put("theaterId", movie.getTheaterId());

                response.put("data", data);
                response.put("msg", "Movie created successfully");

            } else {
                response.put("error", "Failed to create movie.");
                response.put("status", 400);
            }

        } catch (Exception e) {
            e.printStackTrace();
            response.put("status", 500);
            response.put("error", "Invalid date format. Use ISO format like 2024-01-15T08:30:00Z");
        }

        return response;
    }

    public Map<String, Object> getAllMovies(int page) {
        Map<String, Object> response = new HashMap<>();
        int offset = (page - 1) * PAGE_SIZE;

        String sql = """
                SELECT MOVIEID, MOVIENAME, MOVIEDATE, MOVIETIME, TICKETPRICE, POSTERURL, DATEOFCREATION, THEATERID
                FROM MOVIE
                ORDER BY MOVIEDATE DESC
                LIMIT ? OFFSET ?
                """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, PAGE_SIZE, offset);

        Integer totalCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM MOVIE", Integer.class);
        int pageCount = (int) Math.ceil((double) totalCount / PAGE_SIZE);

        List<Map<String, Object>> movies = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> m = new HashMap<>();
            m.put("movieId", row.get("MOVIEID"));
            m.put("movieName", row.get("MOVIENAME"));
            m.put("movieDate", row.get("MOVIEDATE"));
            m.put("movieTime", row.get("MOVIETIME"));
            m.put("ticketPrice", row.get("TICKETPRICE"));
            m.put("posterUrl", row.get("POSTERURL"));
            m.put("dateOfCreation", row.get("DATEOFCREATION"));
            m.put("theaterId", row.get("THEATERID"));
            movies.add(m);
        }

        response.put("data", movies);
        response.put("msg", "All movies fetched successfully");
        response.put("page", page);
        response.put("page_count", pageCount);
        response.put("current_data_count", movies.size());

        return response;
    }

    public Map<String, Object> getMovieById(String movieId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT MOVIEID, MOVIENAME, MOVIEDATE, MOVIETIME, TICKETPRICE, POSTERURL, DATEOFCREATION, THEATERID
                FROM MOVIE
                WHERE MOVIEID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, movieId);

            Map<String, Object> data = new HashMap<>();
            data.put("movieId", row.get("MOVIEID"));
            data.put("movieName", row.get("MOVIENAME"));
            data.put("movieDate", row.get("MOVIEDATE"));
            data.put("movieTime", row.get("MOVIETIME"));
            data.put("ticketPrice", row.get("TICKETPRICE"));
            data.put("posterUrl", row.get("POSTERURL"));
            data.put("dateOfCreation", row.get("DATEOFCREATION"));
            data.put("theaterId", row.get("THEATERID"));

            response.put("data", data);
            response.put("msg", "Movie fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "Movie not found.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> updateMovieById(String movieId, MovieModel movie) {

        System.out.println("Incoming date: " + movie.getMovieDate());
        System.out.println("Incoming time: " + movie.getMovieTime());
        Map<String, Object> response = new HashMap<>();

        try {

            LocalDate movieDate = LocalDate.parse(movie.getMovieDate());
            LocalTime movieTime = LocalTime.parse(movie.getMovieTime());

            String sql = """
                    UPDATE MOVIE
                    SET MOVIENAME = ?, MOVIEDATE = ?, MOVIETIME = ?, TICKETPRICE = ?, POSTERURL = ?, THEATERID = ?
                    WHERE MOVIEID = ?
                    """;

            int result = jdbcTemplate.update(
                    sql,
                    movie.getMovieName(),
                    movieDate,
                    movieTime,
                    movie.getTicketPrice(),
                    movie.getPosterUrl(),
                    movie.getTheaterId(),
                    movieId);

            if (result > 0) {
                response.put("msg", "Movie updated successfully");
            } else {
                response.put("error", "Movie not found or update failed.");
                response.put("status", 404);
            }

        } catch (Exception e) {
            e.printStackTrace();
            response.put("status", 500);
            response.put("error", "Invalid date/time format. Use yyyy-MM-dd and HH:mm:ss");
        }

        return response;
    }

    public Map<String, Object> deleteMovieById(String movieId) {
        Map<String, Object> response = new HashMap<>();

        String sql = "DELETE FROM MOVIE WHERE MOVIEID = ?";
        int result = jdbcTemplate.update(sql, movieId);

        if (result > 0) {
            response.put("msg", "Movie deleted successfully");
        } else {
            response.put("error", "Movie not found.");
            response.put("status", 404);
        }

        return response;
    }
}
