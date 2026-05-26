package com.ticketqueue.backend.services;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ticketqueue.backend.models.RequestQueueModel;
import com.ticketqueue.backend.repositories.RequestQueueRepo;

@Service
public class RequestService {

    @Autowired
    private RequestQueueRepo requestQueueRepo;

    public Map<String, Object> createRequest(RequestQueueModel request) {
        return requestQueueRepo.createRequest(request);
    }

    public Map<String, Object> getRequestById(String requestId) {
        return requestQueueRepo.getRequestById(requestId);
    }

    public Map<String, Object> updateRequestStatus(String requestId, String status) {
        return requestQueueRepo.updateRequestStatus(requestId, status);
    }
}
