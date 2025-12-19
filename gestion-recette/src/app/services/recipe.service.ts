import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { ToastService } from './toast.service';

export interface Recipe {
  id: number;
  name: string;
  description: string;
  ingredients: string[];
  instructions: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  category?: string;
  photo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecipeService {
  // Use direct backend URL without proxy
  private apiUrl = 'http://localhost:8080/api/recettes';
  private addRecipeUrl = 'http://localhost:8080/api/recettes/add';
  private recipes$ = new BehaviorSubject<Recipe[]>([]);
  private loading$ = new BehaviorSubject<boolean>(false);
  private error$ = new BehaviorSubject<string | null>(null);

  constructor(
    private http: HttpClient,
    private toastService: ToastService
  ) {
    console.log('🔧 RecipeService initialized');
    console.log('📍 API URL:', this.apiUrl);
    this.loadRecipes();
  }

  getRecipes(): Observable<Recipe[]> {
    return this.recipes$.asObservable();
  }

  getLoading(): Observable<boolean> {
    return this.loading$.asObservable();
  }

  getError(): Observable<string | null> {
    return this.error$.asObservable();
  }

  getRecipeById(id: number): Observable<Recipe | undefined> {
    return new Observable(observer => {
      const url = `${this.apiUrl}/${id}`;
      console.log('📥 GET:', url);
      
      this.http.get<any>(url, { withCredentials: true }).pipe(
        tap(recipe => {
          console.log('✅ Success:', recipe);
          const transformedRecipe = this.transformRecipeFromSpring(recipe);
          observer.next(transformedRecipe);
          observer.complete();
        }),
        catchError(error => {
          console.error('❌ Error:', error);
          this.handleError(error);
          observer.next(undefined);
          observer.complete();
          return of(undefined);
        })
      ).subscribe();
    });
  }

  addRecipe(recipe: Omit<Recipe, 'id'>): void {
    this.loading$.next(true);
    this.error$.next(null);

    console.log('📤 POST:', this.addRecipeUrl);
    console.log('🍪 Sending with credentials - Auth State will be in session cookie');
    
    try {
      const springRecipe = this.transformRecipeToSpring(recipe);
      console.log('📋 Sending data:', JSON.stringify(springRecipe, null, 2));

      this.http.post<any>(this.addRecipeUrl, springRecipe, {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' }
      }).subscribe({
        next: (newRecipe) => {
          console.log('✅ Recipe added successfully:', newRecipe);
          const transformedRecipe = this.transformRecipeFromSpring(newRecipe);
          const currentRecipes = this.recipes$.value;
          this.recipes$.next([...currentRecipes, transformedRecipe]);
          this.loading$.next(false);
          this.error$.next(null);
          this.toastService.success(`🍽️ Recipe "${newRecipe.name}" added successfully!`);
        },
        error: (error) => {
          console.error('❌ Error adding recipe:', error);
          console.error('📋 Response Status:', error.status);
          console.error('📋 Response Body:', error.error);
          this.handleError(error);
          this.loading$.next(false);
        }
      });
    } catch (error: any) {
      console.error('❌ Validation error before sending:', error.message);
      this.toastService.error(`❌ ${error.message}`);
      this.error$.next(error.message);
      this.loading$.next(false);
    }
  }

  updateRecipe(id: number, recipe: Partial<Recipe>): void {
    this.loading$.next(true);
    this.error$.next(null);

    const url = `${this.apiUrl}/${id}`;
    console.log('📤 PUT:', url);
    
    try {
      const springRecipe = this.transformRecipeToSpring(recipe);
      console.log('📋 Sending data:', JSON.stringify(springRecipe, null, 2));

      this.http.put<any>(url, springRecipe, {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' }
      }).subscribe({
        next: (updatedRecipe) => {
          console.log('✅ Recipe updated successfully:', updatedRecipe);
          const transformedRecipe = this.transformRecipeFromSpring(updatedRecipe);
          const currentRecipes = this.recipes$.value;
          const index = currentRecipes.findIndex(r => r.id === id);
          if (index > -1) {
            currentRecipes[index] = transformedRecipe;
            this.recipes$.next([...currentRecipes]);
          }
          this.loading$.next(false);
          this.error$.next(null);
          this.toastService.success(`✏️ Recipe "${updatedRecipe.name}" updated successfully!`);
        },
        error: (error) => {
          console.error('❌ Error updating recipe:', error);
          this.handleError(error);
          this.loading$.next(false);
        }
      });
    } catch (error: any) {
      console.error('❌ Validation error before sending:', error.message);
      this.toastService.error(`❌ ${error.message}`);
      this.error$.next(error.message);
      this.loading$.next(false);
    }
  }

  deleteRecipe(id: number): void {
    this.loading$.next(true);
    this.error$.next(null);

    const url = `${this.apiUrl}/${id}`;
    console.log('📤 DELETE:', url);
    console.log('🔐 Deleting with authenticated session');

    this.http.delete(url, { withCredentials: true }).pipe(
      tap(() => {
        console.log('✅ Recipe deleted successfully');
        const currentRecipes = this.recipes$.value;
        this.recipes$.next(currentRecipes.filter(r => r.id !== id));
        this.loading$.next(false);
        this.error$.next(null);
        this.toastService.success('🗑️ Recipe deleted successfully!');
      }),
      catchError(error => {
        console.error('❌ Error deleting recipe:', error);
        console.error('📋 Delete Error Status:', error.status);
        console.error('📋 Delete Error Body:', error.error);
        this.handleError(error);
        this.loading$.next(false);
        return of(null);
      })
    ).subscribe();
  }

  private loadRecipes(): void {
    this.loading$.next(true);
    this.error$.next(null);

    console.log('📥 GET:', this.apiUrl);

    this.http.get<any[]>(this.apiUrl, { withCredentials: true }).pipe(
      tap(recipes => {
        console.log('✅ Success:', recipes.length, 'recipes loaded');
        const transformedRecipes = recipes.map(r => this.transformRecipeFromSpring(r));
        this.recipes$.next(transformedRecipes);
        this.loading$.next(false);
      }),
      catchError(error => {
        console.error('❌ Error loading recipes:', error);
        this.handleError(error);
        this.loading$.next(false);
        this.recipes$.next([]);
        return of([]);
      })
    ).subscribe();
  }

  private transformRecipeFromSpring(springRecipe: any): Recipe {
    const ingredientsString = springRecipe.ingredients || '';
    const ingredientsArray = ingredientsString
      .split('\n')
      .map((i: string) => i.trim())
      .filter((i: string) => i.length > 0);

    return {
      id: springRecipe.id,
      name: springRecipe.name,
      description: springRecipe.description || '',
      ingredients: ingredientsArray.length > 0 ? ingredientsArray : ['No ingredients listed'],
      instructions: springRecipe.instructions || '',
      servings: springRecipe.servings || 1,
      prepTime: springRecipe.prepTime || 0,
      cookTime: springRecipe.cookTime || 0,
      category: springRecipe.category || 'Uncategorized',
      photo: springRecipe.photo
    };
  }

  private transformRecipeToSpring(recipe: any): any {
    let ingredientsString = '';
    
    if (Array.isArray(recipe.ingredients)) {
      // Filter out empty strings and join with newlines
      ingredientsString = recipe.ingredients
        .filter((i: string) => i && i.trim().length > 0)
        .map((i: string) => i.trim())
        .join('\n');
    } else if (typeof recipe.ingredients === 'string') {
      // If it's a string, clean it up
      ingredientsString = recipe.ingredients
        .split('\n')
        .filter((i: string) => i.trim().length > 0)
        .map((i: string) => i.trim())
        .join('\n');
    }

    const springData: any = {
      name: (recipe.name || '').trim(),
      description: (recipe.description || '').trim(),
      ingredients: ingredientsString,
      instructions: (recipe.instructions || '').trim(),
      servings: Math.max(1, parseInt(recipe.servings, 10) || 1),
      prepTime: Math.max(0, parseInt(recipe.prepTime, 10) || 0),
      cookTime: Math.max(0, parseInt(recipe.cookTime, 10) || 0),
      category: (recipe.category || 'Uncategorized').trim()
    };

    // Only add photo if it's provided and is not empty
    if (recipe.photo && typeof recipe.photo === 'string' && recipe.photo.trim().length > 0) {
      springData.photo = recipe.photo;
    }

    // Validate required fields - better error messages
    if (!springData.name || springData.name.length === 0) {
      throw new Error('Recipe name is required and cannot be empty');
    }
    if (!springData.description || springData.description.length === 0) {
      throw new Error('Recipe description is required and cannot be empty');
    }
    if (!springData.ingredients || springData.ingredients.length === 0) {
      throw new Error('Recipe must have at least one ingredient');
    }
    if (!springData.instructions || springData.instructions.length === 0) {
      throw new Error('Recipe instructions are required and cannot be empty');
    }

    console.log('✅ Recipe data validated successfully');
    return springData;
  }

  private handleError(error: HttpErrorResponse): void {
    let errorMessage = 'An error occurred';

    if (error.status === 0) {
      errorMessage = '❌ Cannot connect to backend. Make sure the server is running on http://localhost:8080';
    } else if (error.status === 400) {
      errorMessage = `❌ Bad Request (400): ${error.error?.message || 'Invalid data format. Check all fields are properly filled.'}`;
    } else if (error.status === 401) {
      errorMessage = '❌ Unauthorized (401) - Please login first to perform this action';
    } else if (error.status === 403) {
      errorMessage = '❌ Forbidden (403) - You do not have permission to perform this action';
    } else if (error.status === 404) {
      errorMessage = '❌ Not Found (404) - Recipe or endpoint not found';
    } else if (error.status === 405) {
      errorMessage = '❌ Method Not Allowed (405) - The backend endpoint does not support this operation. Check your backend API.';
    } else if (error.status === 500) {
      const errorBody = error.error?.message || error.message;
      errorMessage = `❌ Server Error (500): ${errorBody || 'Please try again.'}`;
    } else {
      errorMessage = `❌ Error ${error.status}: ${error.statusText}`;
    }

    console.error('📋 Error Details:', {
      status: error.status,
      statusText: error.statusText,
      url: error.url,
      message: errorMessage,
      responseBody: error.error,
      headers: error.headers
    });

    this.error$.next(errorMessage);
    this.toastService.error(errorMessage, 5000);
  }
}
