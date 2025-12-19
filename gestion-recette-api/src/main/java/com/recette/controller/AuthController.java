package com.recette.controller;

import com.recette.dto.AuthRequest;
import com.recette.entity.User;
import com.recette.exception.InvalidCredentialsException;
import com.recette.exception.UserAlreadyExistsException;
import com.recette.service.AuthService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody AuthRequest authRequest) {
        try {
            authService.signup(authRequest);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Signup successful");
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (UserAlreadyExistsException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Conflict");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.CONFLICT);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest authRequest, HttpSession session) {
        try {
            // Validate credentials from database
            User user = authService.login(authRequest.getUsername(), authRequest.getPassword());
            session.setAttribute("userId", user.getId());
            session.setAttribute("username", user.getUsername());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("userId", user.getId());
            response.put("username", user.getUsername());
            response.put("authenticated", true);
            
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (InvalidCredentialsException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Unauthorized");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        Map<String, String> response = new HashMap<>();
        response.put("message", "Logout successful");
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
    
    @GetMapping("/status")
    public ResponseEntity<?> status(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        String username = (String) session.getAttribute("username");
        
        Map<String, Object> response = new HashMap<>();
        response.put("authenticated", userId != null);
        response.put("userId", userId != null ? userId : 1L);
        response.put("username", username != null ? username : "dev-user");
        
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
