package com.ticketqueue.backend.repositories;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Repository;

import com.ticketqueue.backend.models.UserModel;
import com.ticketqueue.backend.utils.JwtUtil;

@Repository
public class UserRepo {

    private static final int PAGE_SIZE = 10;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    JwtUtil jwtUtil;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Map<String, Object> userLogin(String userName, String password) {

        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT USERID, FIRSTNAME, LASTNAME, USERNAME, PASSWORD,
                       CONTACTNO, CITY, STATE, ROLE
                FROM USERS
                WHERE USERNAME = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, userName);

            String dbPassword = row.get("PASSWORD").toString();

            if (!passwordEncoder.matches(password, dbPassword)) {
                response.put("status", 401);
                response.put("error", "Invalid username or password");
                return response;
            }

            String token = jwtUtil.generateToken(
                    row.get("USERNAME").toString(),
                    row.get("ROLE").toString());

            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", row.get("USERID"));
            userData.put("firstName", row.get("FIRSTNAME"));
            userData.put("lastName", row.get("LASTNAME"));
            userData.put("userName", row.get("USERNAME"));
            userData.put("contactNo", row.get("CONTACTNO"));
            userData.put("city", row.get("CITY"));
            userData.put("state", row.get("STATE"));
            userData.put("role", row.get("ROLE"));

            response.put("token", token);
            response.put("data", userData);
            response.put("msg", "Login successful");
            response.put("status", 200);

        } catch (EmptyResultDataAccessException e) {
            response.put("status", 401);
            response.put("error", "Invalid username or password");
        }

        return response;
    }

    public Map<String, Object> createNewUser(UserModel user) {

        Map<String, Object> response = new HashMap<>();
        String username = user.getContactNo().trim();

        try {

            String hashedPassword = passwordEncoder.encode(user.getPassword());

            String insertSql = """
                    INSERT INTO USERS
                    (FIRSTNAME, LASTNAME, USERNAME, CONTACTNO, CITY, STATE, PASSWORD, DATEOFREGISTRATION, LASTLOGGEDIN, ROLE)
                    VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NULL, ?)
                    """;

            int result = jdbcTemplate.update(
                    insertSql,
                    user.getFirstName(),
                    user.getLastName(),
                    username,
                    user.getContactNo(),
                    user.getCity(),
                    user.getState(),
                    hashedPassword,
                    "USER"
            );

            if (result > 0) {

                String fetchSql = "SELECT USERID FROM USERS WHERE USERNAME = ?";
                String userId = jdbcTemplate.queryForObject(fetchSql, String.class, username);

                Map<String, Object> userData = new HashMap<>();
                userData.put("userId", userId);
                userData.put("firstName", user.getFirstName());
                userData.put("lastName", user.getLastName());
                userData.put("userName", username);
                userData.put("contactNo", user.getContactNo());
                userData.put("city", user.getCity());
                userData.put("state", user.getState());
                userData.put("role", "USER"); // ✅ response

                response.put("status", 201);
                response.put("msg", "User created successfully");
                response.put("data", userData);
            }

        } catch (org.springframework.dao.DuplicateKeyException e) {
            response.put("status", 409);
            response.put("error", "Username already exists");
        } catch (Exception e) {
            response.put("status", 500);
            response.put("error", "Something went wrong: " + e.getMessage());
        }

        return response;
    }

    public Map<String, Object> getAllUsers(int page) {

        Map<String, Object> response = new HashMap<>();

        if (page < 1) {
            page = 1;
        }

        int offset = (page - 1) * PAGE_SIZE;

        String sql = """
                SELECT USERID, FIRSTNAME, LASTNAME, USERNAME, CONTACTNO, CITY, STATE, ROLE
                FROM USERS
                ORDER BY DATEOFREGISTRATION DESC
                LIMIT ? OFFSET ?
                """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, PAGE_SIZE, offset);

        Integer totalCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM USERS", Integer.class);

        if (totalCount == null)
            totalCount = 0;

        int pageCount = (int) Math.ceil((double) totalCount / PAGE_SIZE);

        List<Map<String, Object>> users = new ArrayList<>();

        for (Map<String, Object> row : rows) {
            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", row.get("USERID"));
            userData.put("firstName", row.get("FIRSTNAME"));
            userData.put("lastName", row.get("LASTNAME"));
            userData.put("userName", row.get("USERNAME"));
            userData.put("contactNo", row.get("CONTACTNO"));
            userData.put("city", row.get("CITY"));
            userData.put("state", row.get("STATE"));
            userData.put("role", row.getOrDefault("ROLE", "USER"));
            users.add(userData);
        }

        response.put("data", users);
        response.put("msg", "All users fetched successfully");
        response.put("page", page);
        response.put("page_count", pageCount);
        response.put("total_count", totalCount);
        response.put("current_data_count", users.size());

        return response;
    }

    public Map<String, Object> getUserById(String userId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT U.USERID, U.FIRSTNAME, U.LASTNAME, U.USERNAME, U.CONTACTNO, U.CITY, U.STATE,
                       U.ROLE
                FROM USERS U WHERE U.USERID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, userId);

            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", row.get("USERID"));
            userData.put("firstName", row.get("FIRSTNAME"));
            userData.put("lastName", row.get("LASTNAME"));
            userData.put("userName", row.get("USERNAME"));
            userData.put("contactNo", row.get("CONTACTNO"));
            userData.put("city", row.get("CITY"));
            userData.put("state", row.get("STATE"));
            userData.put("role", row.getOrDefault("ROLE", "USER"));

            response.put("data", userData);
            response.put("msg", "User fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "User not found.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> getUserByUsername(String userName) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT U.USERID, U.FIRSTNAME, U.LASTNAME, U.USERNAME, U.PASSWORD, U.CONTACTNO, U.CITY, U.STATE,
                       UR.ROLE
                FROM USERS U
                LEFT JOIN USER_ROLE UR ON U.USERID = UR.USERID
                WHERE U.USERNAME = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, userName);
            response.put("data", row);
            response.put("msg", "User fetched successfully");
        } catch (EmptyResultDataAccessException e) {
            response.put("error", "User not found.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> updateUserById(String userId, UserModel user) {
        Map<String, Object> response = new HashMap<>();

        String hashedPassword = passwordEncoder.encode(user.getPassword());

        String sql = """
                UPDATE USERS
                SET FIRSTNAME = ?, LASTNAME = ?, CONTACTNO = ?, CITY = ?, STATE = ?, PASSWORD = ?
                WHERE USERID = ?
                """;

        int result = jdbcTemplate.update(sql,
                user.getFirstName(),
                user.getLastName(),
                user.getContactNo(),
                user.getCity(),
                user.getState(),
                hashedPassword,
                userId);

        if (result > 0) {
            response.put("msg", "User updated successfully");
        } else {
            response.put("error", "User not found or update failed.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> deleteUserById(String userId) {
        Map<String, Object> response = new HashMap<>();

        String sql = "DELETE FROM USERS WHERE USERID = ?";
        int result = jdbcTemplate.update(sql, userId);

        if (result > 0) {
            response.put("msg", "User deleted successfully");
        } else {
            response.put("error", "User not found.");
            response.put("status", 404);
        }

        return response;
    }


    public Map<String, Object> getAllCanceledTickets(String userId, int page) {
        Map<String, Object> response = new HashMap<>();
        int offset = (page - 1) * PAGE_SIZE;

        String sql = """
                SELECT CANCELID, USERID, MOVIEID, SITNO, DATEOFCREATION, STATUS, TICKETIMAGEURL
                FROM CANCEL_REQUEST
                WHERE USERID = ?
                ORDER BY DATEOFCREATION DESC
                LIMIT ? OFFSET ?
                """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, userId, PAGE_SIZE, offset);

        String countSql = "SELECT COUNT(*) FROM CANCEL_REQUEST WHERE USERID = ?";
        Integer totalCount = jdbcTemplate.queryForObject(countSql, Integer.class, userId);
        int pageCount = (int) Math.ceil((double) totalCount / PAGE_SIZE);

        List<Map<String, Object>> tickets = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> ticket = new HashMap<>();
            ticket.put("canceledId", row.get("CANCELID"));
            ticket.put("userId", row.get("USERID"));
            ticket.put("movieId", row.get("MOVIEID"));
            ticket.put("sitNo", row.get("SITNO"));
            ticket.put("dateOfCreation", row.get("DATEOFCREATION"));
            ticket.put("status", row.get("STATUS"));
            ticket.put("ticketImageUrl", row.get("TICKETIMAGEURL"));
            tickets.add(ticket);
        }

        response.put("data", tickets);
        response.put("msg", "All tickets fetched successfully");
        response.put("page", page);
        response.put("page_count", pageCount);
        response.put("current_data_count", tickets.size());

        return response;
    }

    public Map<String, Object> getCanceledTicketById(String cancelId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT CANCELID, USERID, MOVIEID, SITNO, DATEOFCREATION, STATUS, TICKETIMAGEURL
                FROM CANCEL_REQUEST
                WHERE CANCELID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, cancelId);

            Map<String, Object> ticket = new HashMap<>();
            ticket.put("canceledId", row.get("CANCELID"));
            ticket.put("userId", row.get("USERID"));
            ticket.put("movieId", row.get("MOVIEID"));
            ticket.put("sitNo", row.get("SITNO"));
            ticket.put("dateOfCreation", row.get("DATEOFCREATION"));
            ticket.put("status", row.get("STATUS"));
            ticket.put("ticketImageUrl", row.get("TICKETIMAGEURL"));

            response.put("data", ticket);
            response.put("msg", "Ticket fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "Ticket not found.");
            response.put("status", 404);
        }

        return response;
    }

    public Map<String, Object> getAllRequestedTickets(String userId, int page) {
        Map<String, Object> response = new HashMap<>();
        int offset = (page - 1) * PAGE_SIZE;

        String sql = """
                SELECT REQUESTID, USERID, MOVIEID, DATEOFCREATION, STATUS, PRIORITY
                FROM REQUEST_QUEUE
                WHERE USERID = ?
                ORDER BY DATEOFCREATION DESC
                LIMIT ? OFFSET ?
                """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, userId, PAGE_SIZE, offset);

        String countSql = "SELECT COUNT(*) FROM REQUEST_QUEUE WHERE USERID = ?";
        Integer totalCount = jdbcTemplate.queryForObject(countSql, Integer.class, userId);
        int pageCount = (int) Math.ceil((double) totalCount / PAGE_SIZE);

        List<Map<String, Object>> tickets = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> ticket = new HashMap<>();
            ticket.put("requestId", row.get("REQUESTID"));
            ticket.put("userId", row.get("USERID"));
            ticket.put("movieId", row.get("MOVIEID"));
            ticket.put("dateOfCreation", row.get("DATEOFCREATION"));
            ticket.put("status", row.get("STATUS"));
            ticket.put("priority", row.get("PRIORITY"));
            tickets.add(ticket);
        }

        response.put("data", tickets);
        response.put("msg", "All tickets fetched successfully");
        response.put("page", page);
        response.put("page_count", pageCount);
        response.put("current_data_count", tickets.size());

        return response;
    }

    public Map<String, Object> getRequestedTicketById(String requestId) {
        Map<String, Object> response = new HashMap<>();

        String sql = """
                SELECT REQUESTID, USERID, MOVIEID, DATEOFCREATION, STATUS, PRIORITY
                FROM REQUEST_QUEUE
                WHERE REQUESTID = ?
                """;

        try {
            Map<String, Object> row = jdbcTemplate.queryForMap(sql, requestId);

            Map<String, Object> ticket = new HashMap<>();
            ticket.put("requestId", row.get("REQUESTID"));
            ticket.put("userId", row.get("USERID"));
            ticket.put("movieId", row.get("MOVIEID"));
            ticket.put("dateOfCreation", row.get("DATEOFCREATION"));
            ticket.put("status", row.get("STATUS"));
            ticket.put("priority", row.get("PRIORITY"));

            response.put("data", ticket);
            response.put("msg", "Ticket fetched successfully");

        } catch (EmptyResultDataAccessException e) {
            response.put("error", "Request not found.");
            response.put("status", 404);
        }

        return response;
    }
}
