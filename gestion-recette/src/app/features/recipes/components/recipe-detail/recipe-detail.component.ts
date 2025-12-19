import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeService, Recipe } from 'src/app/services/recipe.service';
import { AuthService } from 'src/app/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-recipe-detail',
  templateUrl: './recipe-detail.component.html',
  styleUrls: ['./recipe-detail.component.css']
})
export class RecipeDetailComponent implements OnInit {
  recipe: Recipe | undefined;
  totalTime: number = 0;
  isAuthenticated$: Observable<boolean>;

  constructor(
    private recipeService: RecipeService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.isAuthenticated$ = this.authService.isAuthenticated();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.recipeService.getRecipeById(params['id']).subscribe(recipe => {
        this.recipe = recipe;
        if (recipe) {
          this.totalTime = recipe.prepTime + recipe.cookTime;
        }
      });
    });
  }

  onEdit(): void {
    if (this.recipe) {
      this.router.navigate(['/recipes', this.recipe.id, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/recipes']);
  }

  onDelete(): void {
    if (this.recipe && confirm('Are you sure you want to delete this recipe?')) {
      this.recipeService.deleteRecipe(this.recipe.id);
      this.router.navigate(['/recipes']);
    }
  }

  onPrint(): void {
    window.print();
  }
}
