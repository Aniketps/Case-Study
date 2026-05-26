package com.ticketqueue.backend.repositories;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.ticketqueue.backend.models.CancelRequestModel;
import com.ticketqueue.backend.services.TicketOrchestrationService;

@Repository
public class CancelRequestRepo {

    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private TicketOrchestrationService orchestration;

    public Map<String, Object> createCancelRequest(CancelRequestModel cancel) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                INSERT INTO CANCEL_REQUEST (USERID, MOVIEID, SITNO, DATEOFCREATION, STATUS, TICKETIMAGEURL)
                VALUES (?, ?, ?, NOW(), 'approved', ?)
                """;

        int result = jdbcTemplate.update(sql,
                cancel.getUserId(),
                cancel.getMovieId(),
                cancel.getSitNo(),
                cancel.getTicketImageUrl());

        if (result > 0) {
            String fetchSql = """
                    SELECT CANCELID FROM CANCEL_REQUEST
                    WHERE USERID = ? AND MOVIEID = ? AND SITNO = ?
                    ORDER BY DATEOFCREATION DESC LIMIT 1
                    """;
            String cancelId = jdbcTemplate.queryForObject(fetchSql, String.class,
                    cancel.getUserId(), cancel.getMovieId(), cancel.getSitNo());

            orchestration.onCancelApproved(cancelId, cancel.getMovieId(), cancel.getSitNo());

            Map<String, Object> data = new HashMap<>();
            data.put("cancelId", cancelId);
            data.put("userId", cancel.getUserId());
            data.put("movieId", cancel.getMovieId());
            data.put("sitNo", cancel.getSitNo());
            data.put("status", "approved");
            data.put("ticketImageUrl", cancel.getTicketImageUrl());

            response.put("data", data);
            response.put("msg", "Cancel request submitted and processing started");
        } else {
            response.put("error", "Failed to create cancel request.");
            response.put("status", 400);
        }

        return response;
    }

    public Map<String, Object> updateCancelStatus(String cancelId, String status) {
        Map<String, Object> response = new HashMap<>();

        if (!status.equals("pending") && !status.equals("approved") && !status.equals("rejected")) {
            response.put("error", "Invalid status. Allowed: pending, approved, rejected");
            response.put("status", 400);
            return response;
        }

        String sql = "UPDATE CANCEL_REQUEST SET STATUS = ? WHERE CANCELID = ?";
        int result = jdbcTemplate.update(sql, status, cancelId);

        if (result > 0) {
            response.put("msg", "Cancel request status updated successfully");
            response.put("status", status);

            if ("approved".equals(status)) {
                String fetchSql = "SELECT MOVIEID, SITNO FROM CANCEL_REQUEST WHERE CANCELID = ?";
                Map<String, Object> row = jdbcTemplate.queryForMap(fetchSql, cancelId);

                orchestration.onCancelApproved(
                        cancelId,
                        (String) row.get("MOVIEID"),
                        (String) row.get("SITNO"));
            }

        } else {
            response.put("error", "Cancel request not found or update failed.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> getCancelRequestById(String cancelId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT CANCELID, USERID, MOVIEID, SITNO, DATEOFCREATION, STATUS, TICKETIMAGEURL
                FROM CANCEL_REQUEST
                WHERE CANCELID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, cancelId);

            Map<String, Object> data = new HashMap<>();
            data.put("cancelId", row.get("CANCELID"));
            data.put("userId", row.get("USERID"));
            data.put("movieId", row.get("MOVIEID"));
            data.put("sitNo", row.get("SITNO"));
            data.put("dateOfCreation", row.get("DATEOFCREATION"));
            data.put("status", row.get("STATUS"));
            data.put("ticketImageUrl", row.get("TICKETIMAGEURL"));

            response.put("data", data);
            response.put("msg", "Cancel request fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "Cancel request not found.");
            response.put("status", 404);
        }

        return response;
    }
}
