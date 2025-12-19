package com.recette.service;

import com.recette.entity.Recette;
import com.recette.exception.RecipeNotFoundException;
import com.recette.exception.UnauthorizedException;
import com.recette.repository.RecetteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class RecetteService {
    
    @Autowired
    private RecetteRepository recetteRepository;
    
    public List<Recette> getAllRecettes() {
        return recetteRepository.findAll();
    }
    
    public Optional<Recette> getRecetteById(Long id) {
        return recetteRepository.findById(id);
    }
    
    public Recette saveRecette(Recette recette, Long userId) {
        recette.setUserId(userId);
        return recetteRepository.save(recette);
    }
    
    public Recette updateRecette(Long id, Recette recette, Long userId) {
        Optional<Recette> existingRecette = recetteRepository.findById(id);
        if (existingRecette.isEmpty()) {
            throw new RecipeNotFoundException("Recipe not found");
        }
        
        Recette recetteToUpdate = existingRecette.get();
        // Allow update if recipe has no owner (legacy recipes) or if user is the owner
        if (recetteToUpdate.getUserId() != null && !recetteToUpdate.getUserId().equals(userId)) {
            throw new UnauthorizedException("You are not authorized to update this recipe");
        }
        
        recetteToUpdate.setUserId(userId);
        recetteToUpdate.setPhoto(recette.getPhoto());
        recetteToUpdate.setName(recette.getName());
        recetteToUpdate.setDescription(recette.getDescription());
        recetteToUpdate.setServings(recette.getServings());
        recetteToUpdate.setPrepTime(recette.getPrepTime());
        recetteToUpdate.setCookTime(recette.getCookTime());
        recetteToUpdate.setIngredients(recette.getIngredients());
        recetteToUpdate.setInstructions(recette.getInstructions());
        recetteToUpdate.setCategory(recette.getCategory());
        return recetteRepository.save(recetteToUpdate);
    }
    
    public void deleteRecette(Long id, Long userId) {
        Optional<Recette> existingRecette = recetteRepository.findById(id);
        if (existingRecette.isEmpty()) {
            throw new RecipeNotFoundException("Recipe not found");
        }
        
        Recette recette = existingRecette.get();
        // Allow delete if recipe has no owner (legacy recipes) or if user is the owner
        if (recette.getUserId() != null && !recette.getUserId().equals(userId)) {
            throw new UnauthorizedException("You are not authorized to delete this recipe");
        }
        
        recetteRepository.deleteById(id);
    }
}
