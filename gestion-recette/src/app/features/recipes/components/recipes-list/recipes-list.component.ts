import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RecipeService, Recipe } from 'src/app/services/recipe.service';
import { AuthService } from 'src/app/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-recipes-list',
  templateUrl: './recipes-list.component.html',
  styleUrls: ['./recipes-list.component.css']
})
export class RecipesListComponent implements OnInit {
  recipes$ = this.recipeService.getRecipes();
  isAuthenticated$: Observable<boolean>;
  isModalOpen = false;

  constructor(
    private recipeService: RecipeService,
    private authService: AuthService,
    private router: Router
  ) {
    this.isAuthenticated$ = this.authService.isAuthenticated();
  }

  ngOnInit(): void { }

  onDelete(id: number | undefined): void {
    if (id && confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(id);
    }
  }

  onEdit(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/recipes', id, 'edit']);
    }
  }

  onView(id: number | undefined): void {
    if (id) {
      this.router.navigate(['/recipes', id]);
    }
  }

  openAddRecipeModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onRecipeAdded(): void {
    this.isModalOpen = false;
  }
}
