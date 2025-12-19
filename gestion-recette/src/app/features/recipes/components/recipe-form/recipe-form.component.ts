import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeService, Recipe } from 'src/app/services/recipe.service';

@Component({
  selector: 'app-recipe-form',
  templateUrl: './recipe-form.component.html',
  styleUrls: ['./recipe-form.component.css']
})
export class RecipeFormComponent implements OnInit {
  @ViewChild('photoInput') photoInput!: ElementRef<HTMLInputElement>;

  form!: FormGroup;
  isEditMode = false;
  recipeId: number | null = null;
  photoPreview: string | null = null;
  isLoading = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    
    this.recipeService.getLoading().subscribe(loading => {
      this.isLoading = loading;
    });

    this.recipeService.getError().subscribe(error => {
      this.errorMessage = error;
      if (error) {
        console.error('Recipe service error:', error);
      }
    });
    
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.recipeId = params['id'];
        this.loadRecipe(params['id']);
      }
    });
  }

  private initializeForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      ingredients: ['', Validators.required],
      instructions: ['', Validators.required],
      servings: [1, [Validators.required, Validators.min(1)]],
      prepTime: [0, [Validators.required, Validators.min(0)]],
      cookTime: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required]
    });
  }

  private loadRecipe(id: number): void {
    this.recipeService.getRecipeById(id).subscribe(recipe => {
      if (recipe) {
        this.form.patchValue({
          name: recipe.name,
          description: recipe.description,
          ingredients: recipe.ingredients.join('\n'),
          instructions: recipe.instructions,
          servings: recipe.servings,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          category: recipe.category || ''
        });
        if (recipe.photo) {
          this.photoPreview = recipe.photo;
        }
      }
    });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'File size must be less than 5MB';
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Please select a valid image file';
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) {
          this.photoPreview = e.target.result as string;
          this.errorMessage = null;
        }
      };
      reader.onerror = () => {
        this.errorMessage = 'Failed to read file';
      };
      reader.readAsDataURL(file);
    }
  }

  triggerPhotoInput(): void {
    this.photoInput.nativeElement.click();
  }

  removePhoto(): void {
    this.photoPreview = null;
    if (this.photoInput && this.photoInput.nativeElement) {
      this.photoInput.nativeElement.value = '';
    }
  }

  onSubmit(): void {
    if (!this.form.valid) {
      this.errorMessage = 'Please fill in all required fields correctly';
      console.error('Form validation failed:', this.form.errors);
      return;
    }

    this.errorMessage = null;

    try {
      const formValue = this.form.value;
      
      let ingredientsArray: string[] = [];
      if (typeof formValue.ingredients === 'string') {
        ingredientsArray = formValue.ingredients
          .split('\n')
          .map((i: string) => i.trim())
          .filter((i: string) => i.length > 0);
      } else if (Array.isArray(formValue.ingredients)) {
        ingredientsArray = formValue.ingredients.filter((i: string) => i && i.trim().length > 0);
      }

      if (ingredientsArray.length === 0) {
        this.errorMessage = 'Please add at least one ingredient (one per line)';
        return;
      }

      const recipeData: any = {
        name: (formValue.name || '').trim(),
        description: (formValue.description || '').trim(),
        ingredients: ingredientsArray,
        instructions: (formValue.instructions || '').trim(),
        servings: Math.max(1, parseInt(formValue.servings, 10) || 1),
        prepTime: Math.max(0, parseInt(formValue.prepTime, 10) || 0),
        cookTime: Math.max(0, parseInt(formValue.cookTime, 10) || 0),
        category: (formValue.category || 'Uncategorized').trim()
      };

      if (this.photoPreview && this.photoPreview.trim().length > 0) {
        recipeData.photo = this.photoPreview;
      }

      if (!recipeData.name) {
        this.errorMessage = 'Recipe name cannot be empty';
        return;
      }
      if (!recipeData.description) {
        this.errorMessage = 'Recipe description cannot be empty';
        return;
      }
      if (!recipeData.instructions) {
        this.errorMessage = 'Recipe instructions cannot be empty';
        return;
      }

      console.log('📤 Submitting recipe:', JSON.stringify(recipeData, null, 2));

      if (this.isEditMode && this.recipeId) {
        console.log(`Updating recipe ID: ${this.recipeId}`);
        this.recipeService.updateRecipe(this.recipeId, recipeData);
      } else {
        console.log('Adding new recipe');
        this.recipeService.addRecipe(recipeData);
      }

      // Subscribe to error state and navigate on success
      this.recipeService.getError().subscribe(error => {
        if (!error && !this.isLoading) {
          console.log('✅ Recipe saved - navigating to recipes list');
          this.router.navigate(['/recipes']);
        }
      });
    } catch (error: any) {
      console.error('Error during form submission:', error);
      this.errorMessage = error.message || 'An unexpected error occurred. Please try again.';
    }
  }

  onCancel(): void {
    this.router.navigate(['/recipes']);
  }
}
