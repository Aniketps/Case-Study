package com.ticketqueue.backend.repositories;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.ticketqueue.backend.models.TheaterModel;


@Repository
public class TheaterRepo {

    private static final int PAGE_SIZE = 10;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public Map<String, Object> createTheater(TheaterModel theater) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                INSERT INTO THEATER (THEATERNAME, LANDMARK, CITY, STATE, COUNTRY, PINCODE, DATEOFCREATION)
                VALUES (?, ?, ?, ?, ?, ?, NOW())
                """;

        int result = jdbcTemplate.update(sql,
                theater.getTheaterName(),
                theater.getLandMark(),
                theater.getCity(),
                theater.getState(),
                theater.getCountry(),
                theater.getPinCode());

        if (result > 0) {
            String fetchSql = "SELECT THEATERID FROM THEATER WHERE THEATERNAME = ? AND CITY = ? ORDER BY DATEOFCREATION DESC LIMIT 1";
            String theaterId = jdbcTemplate.queryForObject(fetchSql, String.class,
                    theater.getTheaterName(), theater.getCity());

            Map<String, Object> data = new HashMap<>();
            data.put("theaterId",   theaterId);
            data.put("theaterName", theater.getTheaterName());
            data.put("landMark",    theater.getLandMark());
            data.put("city",        theater.getCity());
            data.put("state",       theater.getState());
            data.put("country",     theater.getCountry());
            data.put("pinCode",     theater.getPinCode());

            response.put("data", data);
            response.put("msg",  "Theater created successfully");
        } else {
            response.put("error",  "Failed to create theater.");
            response.put("status", 400);
        }

        return response;
    }

    public Map<String, Object> getAllTheaters(int page) {
        Map<String, Object> response = new HashMap<>();
        int offset = (page - 1) * PAGE_SIZE;

        String sql = """
                SELECT THEATERID, THEATERNAME, LANDMARK, CITY, STATE, COUNTRY, PINCODE
                FROM THEATER
                ORDER BY DATEOFCREATION DESC
                LIMIT ? OFFSET ?
                """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, PAGE_SIZE, offset);

        Integer totalCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM THEATER", Integer.class);
        int pageCount = (int) Math.ceil((double) totalCount / PAGE_SIZE);

        List<Map<String, Object>> theaters = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> t = new HashMap<>();
            t.put("theaterId",   row.get("THEATERID"));
            t.put("theaterName", row.get("THEATERNAME"));
            t.put("landMark",    row.get("LANDMARK"));
            t.put("city",        row.get("CITY"));
            t.put("state",       row.get("STATE"));
            t.put("country",     row.get("COUNTRY"));
            t.put("pinCode",     row.get("PINCODE"));
            theaters.add(t);
        }

        response.put("data",               theaters);
        response.put("msg",                "All theaters fetched successfully");
        response.put("page",               page);
        response.put("page_count",         pageCount);
        response.put("current_data_count", theaters.size());

        return response;
    }

    public Map<String, Object> getTheaterById(String theaterId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT THEATERID, THEATERNAME, LANDMARK, CITY, STATE, COUNTRY, PINCODE
                FROM THEATER
                WHERE THEATERID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, theaterId);

            Map<String, Object> data = new HashMap<>();
            data.put("theaterId",   row.get("THEATERID"));
            data.put("theaterName", row.get("THEATERNAME"));
            data.put("landMark",    row.get("LANDMARK"));
            data.put("city",        row.get("CITY"));
            data.put("state",       row.get("STATE"));
            data.put("country",     row.get("COUNTRY"));
            data.put("pinCode",     row.get("PINCODE"));

            response.put("data", data);
            response.put("msg",  "Theater fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error",  "Theater not found.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> updateTheaterById(String theaterId, TheaterModel theater) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                UPDATE THEATER
                SET THEATERNAME = ?, LANDMARK = ?, CITY = ?, STATE = ?, COUNTRY = ?, PINCODE = ?
                WHERE THEATERID = ?
                """;

        int result = jdbcTemplate.update(sql,
                theater.getTheaterName(),
                theater.getLandMark(),
                theater.getCity(),
                theater.getState(),
                theater.getCountry(),
                theater.getPinCode(),
                theaterId);

        if (result > 0) {
            response.put("msg", "Theater updated successfully");
        } else {
            response.put("error",  "Theater not found or update failed.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> deleteTheaterById(String theaterId) {
        Map<String, Object> response = new HashMap<>();

        String sql = "DELETE FROM THEATER WHERE THEATERID = ?";
        int result = jdbcTemplate.update(sql, theaterId);

        if (result > 0) {
            response.put("msg", "Theater deleted successfully");
        } else {
            response.put("error",  "Theater not found.");
            response.put("status", 404);
        }

        return response;
    }
}
