package com.ticketqueue.backend.utils;

import java.util.Map;

import tools.jackson.databind.ObjectMapper;

public class MyJSON {
    public static String getJson(Map<String, String> userData){
        ObjectMapper objectMapper = new ObjectMapper();
        String jsonString = objectMapper.writeValueAsString(userData);
        return jsonString;
    }
}
