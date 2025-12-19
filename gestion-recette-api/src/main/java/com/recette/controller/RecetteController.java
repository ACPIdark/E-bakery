package com.recette.controller;

import com.recette.entity.Recette;
import com.recette.exception.RecipeNotFoundException;
import com.recette.exception.UnauthorizedException;
import com.recette.service.RecetteService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/recettes")
public class RecetteController {
    
    private final RecetteService recetteService;
    
    public RecetteController(RecetteService recetteService) {
        this.recetteService = recetteService;
    }
    
    @GetMapping
    public ResponseEntity<List<Recette>> getAllRecettes() {
        List<Recette> recettes = recetteService.getAllRecettes();
        return new ResponseEntity<>(recettes, HttpStatus.OK);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Recette> getRecetteById(@PathVariable Long id) {
        Optional<Recette> recette = recetteService.getRecetteById(id);
        return recette.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
    
    @PostMapping("/add")
    public ResponseEntity<?> createRecette(@RequestBody Recette recette, HttpSession session) {
        // For development: use default userId of 1, or from session if available
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            userId = 1L; // Default user for development
        }
        
        Recette savedRecette = recetteService.saveRecette(recette, userId);
        return new ResponseEntity<>(savedRecette, HttpStatus.CREATED);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateRecette(@PathVariable Long id, @RequestBody Recette recette, HttpSession session) {
        // For development: use default userId of 1, or from session if available
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            userId = 1L; // Default user for development
        }
        
        try {
            Recette updatedRecette = recetteService.updateRecette(id, recette, userId);
            return new ResponseEntity<>(updatedRecette, HttpStatus.OK);
        } catch (RecipeNotFoundException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Not Found");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        } catch (UnauthorizedException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Forbidden");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRecette(@PathVariable Long id, HttpSession session) {
        // For development: use default userId of 1, or from session if available
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            userId = 1L; // Default user for development
        }
        
        try {
            recetteService.deleteRecette(id, userId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Recipe deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RecipeNotFoundException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Not Found");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        } catch (UnauthorizedException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Forbidden");
            error.put("message", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
        }
    }
}
