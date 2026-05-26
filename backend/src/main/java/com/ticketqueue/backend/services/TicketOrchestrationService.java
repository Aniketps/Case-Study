package com.ticketqueue.backend.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Service
public class TicketOrchestrationService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public void onNewRequest(String requestId, String movieId) {

        String sql = """
                SELECT CR.CANCELID, CR.SITNO
                FROM CANCEL_REQUEST CR
                WHERE CR.MOVIEID = ?
                  AND CR.STATUS = 'approved'
                  AND CR.CANCELID NOT IN (
                      SELECT CANCELID FROM REQUESTED_CANCEL_MAIN
                      WHERE STATUS IN ('pending', 'processed')
                  )
                ORDER BY CR.DATEOFCREATION ASC
                LIMIT 1
                """;

        List<Map<String, Object>> available = jdbcTemplate.queryForList(sql, movieId);

        if (!available.isEmpty()) {
            String cancelId = (String) available.get(0).get("CANCELID");
            String sitNo    = (String) available.get(0).get("SITNO");
            offerTicketToRequest(requestId, cancelId, sitNo, movieId);
        }
    }

    public void onCancelApproved(String cancelId, String movieId, String sitNo) {

        List<Map<String, Object>> waiting = jdbcTemplate.queryForList("""
                SELECT REQUESTID, STATUS, PRIORITY
                FROM REQUEST_QUEUE
                WHERE MOVIEID = ? AND STATUS = 'pending'
                ORDER BY PRIORITY ASC
                LIMIT 1
                """, movieId);

        System.out.println("[DEBUG] onCancelApproved → pending queue size=" + waiting.size());

        if (!waiting.isEmpty()) {
            String nextRequestId = (String) waiting.get(0).get("REQUESTID");
            System.out.println("[DEBUG] Next requestId=" + nextRequestId
                    + " priority=" + waiting.get(0).get("PRIORITY"));
            offerTicketToRequest(nextRequestId, cancelId, sitNo, movieId);
        } else {
            System.out.println("[DEBUG] No pending requests in queue for movieId=" + movieId);
        }
    }

    private void offerTicketToRequest(String requestId, String cancelId, String sitNo, String movieId) {

        jdbcTemplate.update(
                "UPDATE REQUEST_QUEUE SET STATUS = 'confirmed' WHERE REQUESTID = ?",
                requestId);

        jdbcTemplate.update(
                "DELETE FROM REQUESTED_CANCEL_MAIN WHERE CANCELID = ?",
                cancelId);

        jdbcTemplate.update("""
                INSERT INTO REQUESTED_CANCEL_MAIN (CANCELID, REQUESTID, STATUS, PAYMENTSTATUS, EXPIREIN)
                VALUES (?, ?, 'pending', 'pending', DATEADD('MINUTE', 20, NOW()))
                """, cancelId, requestId);

        System.out.println("[OFFER] requestId=" + requestId
                + " offered seat=" + sitNo + ". 20 min to pay.");

        scheduleExpiry(requestId, cancelId, movieId, sitNo);
    }

    private void scheduleExpiry(String requestId, String cancelId, String movieId, String sitNo) {
        ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();

        scheduler.schedule(() -> {
            try {
                List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                        "SELECT STATUS FROM REQUEST_QUEUE WHERE REQUESTID = ?", requestId);

                if (rows.isEmpty()) return;

                String currentStatus = (String) rows.get(0).get("STATUS");

                if ("confirmed".equals(currentStatus)) {
                    jdbcTemplate.update(
                            "UPDATE REQUEST_QUEUE SET STATUS = 'expired' WHERE REQUESTID = ?",
                            requestId);

                    jdbcTemplate.update(
                            "DELETE FROM REQUESTED_CANCEL_MAIN WHERE CANCELID = ? AND REQUESTID = ?",
                            cancelId, requestId);

                    System.out.println("[EXPIRED] requestId=" + requestId
                            + " did not pay. Moving to next.");

                    onCancelApproved(cancelId, movieId, sitNo);
                }

            } finally {
                scheduler.shutdown();
            }
        }, 20, TimeUnit.MINUTES);
    }

    public Map<String, Object> onPaymentSuccess(String requestId, String cancelId) {
        Map<String, Object> response = new HashMap<>();

        List<Map<String, Object>> requestRows = jdbcTemplate.queryForList(
                "SELECT STATUS FROM REQUEST_QUEUE WHERE REQUESTID = ?", requestId);

        if (requestRows.isEmpty()) {
            response.put("error", "Request not found.");
            response.put("status", 404);
            return response;
        }

        String currentStatus = (String) requestRows.get(0).get("STATUS");
        if (!"confirmed".equals(currentStatus)) {
            response.put("error", "This offer has expired or is no longer valid.");
            response.put("status", 400);
            return response;
        }

        List<Map<String, Object>> offerRows = jdbcTemplate.queryForList("""
                SELECT EXPIREIN FROM REQUESTED_CANCEL_MAIN
                WHERE CANCELID = ? AND REQUESTID = ? AND STATUS = 'pending'
                AND EXPIREIN > NOW()
                """, cancelId, requestId);

        if (offerRows.isEmpty()) {
            jdbcTemplate.update(
                    "UPDATE REQUEST_QUEUE SET STATUS = 'expired' WHERE REQUESTID = ?",
                    requestId);
            jdbcTemplate.update(
                    "DELETE FROM REQUESTED_CANCEL_MAIN WHERE CANCELID = ? AND REQUESTID = ?",
                    cancelId, requestId);

            response.put("error", "Payment window has expired. Your slot has been released.");
            response.put("status", 410);
            return response;
        }

        List<Map<String, Object>> cancelRows = jdbcTemplate.queryForList(
                "SELECT SITNO FROM CANCEL_REQUEST WHERE CANCELID = ?", cancelId);

        if (cancelRows.isEmpty()) {
            response.put("error", "Cancel ticket not found. Check your cancelId.");
            response.put("status", 404);
            return response;
        }

        String sitNo = (String) cancelRows.get(0).get("SITNO");

        jdbcTemplate.update(
                "UPDATE REQUEST_QUEUE SET STATUS = 'approved' WHERE REQUESTID = ?",
                requestId);

        jdbcTemplate.update("""
                UPDATE REQUESTED_CANCEL_MAIN
                SET STATUS = 'processed', PAYMENTSTATUS = 'refunded'
                WHERE CANCELID = ? AND REQUESTID = ?
                """, cancelId, requestId);

        jdbcTemplate.update(
                "UPDATE CANCEL_REQUEST SET STATUS = 'approved' WHERE CANCELID = ?",
                cancelId);

        System.out.println("[PAID] requestId=" + requestId
                + " successfully allocated seat=" + sitNo);

        Map<String, Object> data = new HashMap<>();
        data.put("requestId", requestId);
        data.put("cancelId",  cancelId);
        data.put("sitNo",     sitNo);
        data.put("message",   "Payment successful! Seat " + sitNo + " is now yours.");

        response.put("data", data);
        response.put("msg",  "Ticket allocated successfully");
        return response;
    }

    public Map<String, Object> getCurrentOffer(String movieId) {
        Map<String, Object> response = new HashMap<>();

        List<Map<String, Object>> stuckRows = jdbcTemplate.queryForList("""
                SELECT CR.CANCELID, CR.SITNO
                FROM CANCEL_REQUEST CR
                WHERE CR.MOVIEID = ?
                  AND CR.STATUS = 'approved'
                  AND CR.CANCELID NOT IN (
                      SELECT CANCELID FROM REQUESTED_CANCEL_MAIN
                      WHERE STATUS IN ('pending', 'processed')
                      AND EXPIREIN > NOW()
                  )
                """, movieId);

        System.out.println("[DEBUG] Unassigned cancel tickets found: " + stuckRows.size());

        for (Map<String, Object> stuck : stuckRows) {
            String stuckCancelId = (String) stuck.get("CANCELID");
            String stuckSitNo    = (String) stuck.get("SITNO");

            System.out.println("[DEBUG] Cleaning up and re-offering cancelId=" + stuckCancelId);

            jdbcTemplate.update(
                    "DELETE FROM REQUESTED_CANCEL_MAIN WHERE CANCELID = ?",
                    stuckCancelId);

            onCancelApproved(stuckCancelId, movieId, stuckSitNo);
        }

        List<Map<String, Object>> rows = jdbcTemplate.queryForList("""
                SELECT
                    RCM.REQUESTID,
                    RCM.CANCELID,
                    RCM.STATUS        AS offerStatus,
                    RCM.PAYMENTSTATUS,
                    RCM.EXPIREIN,
                    RQ.USERID,
                    RQ.PRIORITY,
                    CR.SITNO
                FROM REQUESTED_CANCEL_MAIN RCM
                JOIN REQUEST_QUEUE  RQ ON RQ.REQUESTID = RCM.REQUESTID
                JOIN CANCEL_REQUEST CR ON CR.CANCELID  = RCM.CANCELID
                WHERE CR.MOVIEID = ?
                  AND RCM.STATUS = 'pending'
                  AND RCM.EXPIREIN > NOW()
                ORDER BY RQ.PRIORITY ASC
                """, movieId);

        System.out.println("[DEBUG] Active offers after re-assignment: " + rows.size());

        if (rows.isEmpty()) {
            response.put("msg", "No active ticket offer for this movie");
        } else {
            response.put("data", rows);
            response.put("msg",  "Active offer found");
        }

        return response;
    }
}