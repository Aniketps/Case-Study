package com.ticketqueue.backend.services;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ticketqueue.backend.models.CancelRequestModel;
import com.ticketqueue.backend.repositories.CancelRequestRepo;

@Service
public class CancelService {

    @Autowired
    private CancelRequestRepo cancelRequestRepo;

    public Map<String, Object> createCancelRequest(CancelRequestModel cancel) {
        return cancelRequestRepo.createCancelRequest(cancel);
    }

    public Map<String, Object> getCancelRequestById(String cancelId) {
        return cancelRequestRepo.getCancelRequestById(cancelId);
    }

    public Map<String, Object> updateCancelStatus(String cancelId, String status) {
        return cancelRequestRepo.updateCancelStatus(cancelId, status);
    }
}
