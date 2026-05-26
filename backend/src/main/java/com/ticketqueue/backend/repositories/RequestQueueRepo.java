package com.ticketqueue.backend.repositories;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.ticketqueue.backend.models.RequestQueueModel;
import com.ticketqueue.backend.services.TicketOrchestrationService;

@Repository
public class RequestQueueRepo {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private TicketOrchestrationService orchestrationService;

    public Map<String, Object> createRequest(RequestQueueModel request) {
        Map<String, Object> response = new HashMap<>();

        String countSql = """
                SELECT COUNT(*) FROM REQUEST_QUEUE
                WHERE MOVIEID = ? AND STATUS IN ('pending', 'confirmed')
                """;
        int currentCount = jdbcTemplate.queryForObject(countSql, Integer.class, request.getMovieId());

        int priority = currentCount + 1;

        String sql = """
                INSERT INTO REQUEST_QUEUE (USERID, MOVIEID, DATEOFCREATION, STATUS, PRIORITY)
                VALUES (?, ?, NOW(), 'pending', ?)
                """;

        int result = jdbcTemplate.update(sql,
                request.getUserId(),
                request.getMovieId(),
                priority);

        if (result > 0) {
            String fetchSql = """
                    SELECT REQUESTID FROM REQUEST_QUEUE
                    WHERE USERID = ? AND MOVIEID = ?
                    ORDER BY DATEOFCREATION DESC LIMIT 1
                    """;
            String requestId = jdbcTemplate.queryForObject(fetchSql, String.class,
                    request.getUserId(), request.getMovieId());

            Map<String, Object> data = new HashMap<>();
            data.put("requestId", requestId);
            data.put("userId", request.getUserId());
            data.put("movieId", request.getMovieId());
            data.put("status", "pending");
            data.put("priority", priority);

            response.put("data", data);
            response.put("msg", "Ticket request created successfully. Your queue position: " + priority);
            orchestrationService.onNewRequest(requestId, request.getMovieId());
        } else {
            response.put("error", "Failed to create ticket request.");
            response.put("status", 400);
        }

        return response;
    }

    public Map<String, Object> updateRequestStatus(String requestId, String status) {
        Map<String, Object> response = new HashMap<>();

        if (!status.equals("pending") && !status.equals("confirmed")
                && !status.equals("cancelled") && !status.equals("expired")) {
            response.put("error", "Invalid status value. Allowed: pending, confirmed, cancelled, expired");
            response.put("status", 400);
            return response;
        }

        String sql = "UPDATE REQUEST_QUEUE SET STATUS = ? WHERE REQUESTID = ?";
        int result = jdbcTemplate.update(sql, status, requestId);

        if (result > 0) {
            response.put("msg", "Request status updated successfully");
            response.put("status", status);
        } else {
            response.put("error", "Request not found or update failed.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> getRequestById(String requestId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT REQUESTID, USERID, MOVIEID, DATEOFCREATION, STATUS, PRIORITY
                FROM REQUEST_QUEUE
                WHERE REQUESTID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, requestId);

            Map<String, Object> data = new HashMap<>();
            data.put("requestId", row.get("REQUESTID"));
            data.put("userId", row.get("USERID"));
            data.put("movieId", row.get("MOVIEID"));
            data.put("dateOfCreation", row.get("DATEOFCREATION"));
            data.put("status", row.get("STATUS"));
            data.put("priority", row.get("PRIORITY"));

            response.put("data", data);
            response.put("msg", "Request fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "Request not found.");
            response.put("status", 404);
        }

        return response;
    }
}
