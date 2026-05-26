package com.ticketqueue.backend.models;

public class MovieModel {
    private String movieId;
    private String movieName;
    private String movieDate;
    private String movieTime;
    private String ticketPrice;
    private String posterUrl;
    private String dateOfCreation;
    private String theaterId;
    public String getMovieId() {
        return movieId;
    }
    public void setMovieId(String movieId) {
        this.movieId = movieId;
    }
    public String getMovieName() {
        return movieName;
    }
    public void setMovieName(String movieName) {
        this.movieName = movieName;
    }
    public String getMovieDate() {
        return movieDate;
    }
    public void setMovieDate(String movieDate) {
        this.movieDate = movieDate;
    }
    public String getMovieTime() {
        return movieTime;
    }
    public void setMovieTime(String movieTime) {
        this.movieTime = movieTime;
    }
    public String getTicketPrice() {
        return ticketPrice;
    }
    public void setTicketPrice(String ticketPrice) {
        this.ticketPrice = ticketPrice;
    }
    public String getPosterUrl() {
        return posterUrl;
    }
    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }
    public String getDateOfCreation() {
        return dateOfCreation;
    }
    public void setDateOfCreation(String dateOfCreation) {
        this.dateOfCreation = dateOfCreation;
    }
    public String getTheaterId() {
        return theaterId;
    }
    public void setTheaterId(String theaterId) {
        this.theaterId = theaterId;
    }

    
}
