package com.ticketqueue.backend.models;

public class RequestedCancelMainModel {
    private String requestId;
    private String cancelId;
    private String status;
    private String paymentStatus;
    private String expireIn;
    
    public String getRequestId() {
        return requestId;
    }
    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }
    public String getCancelId() {
        return cancelId;
    }
    public void setCancelId(String cancelId) {
        this.cancelId = cancelId;
    }
    public String getStatus() {
        return status;
    }
    public void setStatus(String status) {
        this.status = status;
    }
    public String getPaymentStatus() {
        return paymentStatus;
    }
    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }
    public String getExpireIn() {
        return expireIn;
    }
    public void setExpireIn(String expireIn) {
        this.expireIn = expireIn;
    }

    
}
