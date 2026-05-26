package com.ticketqueue.backend.models;

public class CancelRequestModel {
    private String cancelId;
    private String userId;
    private String movieId;
    private String sitNo;
    private String dateOfCreation;
    private String status;
    private String ticketImageUrl;
    
    public String getCancelId() {
        return cancelId;
    }
    public void setCancelId(String cancelId) {
        this.cancelId = cancelId;
    }
    public String getUserId() {
        return userId;
    }
    public void setUserId(String userId) {
        this.userId = userId;
    }
    public String getMovieId() {
        return movieId;
    }
    public void setMovieId(String movieId) {
        this.movieId = movieId;
    }
    public String getSitNo() {
        return sitNo;
    }
    public void setSitNo(String sitNo) {
        this.sitNo = sitNo;
    }
    public String getDateOfCreation() {
        return dateOfCreation;
    }
    public void setDateOfCreation(String dateOfCreation) {
        this.dateOfCreation = dateOfCreation;
    }
    public String getStatus() {
        return status;
    }
    public void setStatus(String status) {
        this.status = status;
    }
    public String getTicketImageUrl() {
        return ticketImageUrl;
    }
    public void setTicketImageUrl(String ticketImageUrl) {
        this.ticketImageUrl = ticketImageUrl;
    }
}
