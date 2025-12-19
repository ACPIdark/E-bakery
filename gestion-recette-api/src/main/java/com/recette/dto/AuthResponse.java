package com.recette.dto;

public class AuthResponse {
    private String message;
    private boolean authenticated;
    private String username;
    
    public AuthResponse(String message) {
        this.message = message;
    }
    
    public AuthResponse(String message, boolean authenticated, String username) {
        this.message = message;
        this.authenticated = authenticated;
        this.username = username;
    }
    
    // Getters and Setters
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public boolean isAuthenticated() { return authenticated; }
    public void setAuthenticated(boolean authenticated) { this.authenticated = authenticated; }
    
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}
