package com.ticketqueue.backend.models;

import java.util.HashMap;
import java.util.Map;

public class ErrorResponse {
    public static int status;
    public static String error;
    public static String message;
    public static String path;
    
    public static Map<String, String> getSendResponse(){
        Map<String, String> response = new HashMap<>();
        response.put("status", String.valueOf(status));
        response.put("error", error);
        response.put("message", message);
        response.put("path", path);

        return response;
    }
}
