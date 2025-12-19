import { Component, EventEmitter, Input, Output, ViewChild, ElementRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RecipeService } from 'src/app/services/recipe.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-recipe-modal',
  templateUrl: './recipe-modal.component.html',
  styleUrls: ['./recipe-modal.component.css']
})
export class RecipeModalComponent implements OnInit {
  @Input() isOpen = false;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSuccess = new EventEmitter<void>();
  @ViewChild('photoInput') photoInput!: ElementRef<HTMLInputElement>;

  form!: FormGroup;
  photoPreview: string | null = null;
  isLoading = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private recipeService: RecipeService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    
    this.recipeService.getLoading().subscribe(loading => {
      this.isLoading = loading;
    });

    this.recipeService.getError().subscribe(error => {
      this.errorMessage = error;
      console.log('Modal Error State:', error);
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

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'File size must be less than 5MB';
        return;
      }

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
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    // Get current auth state directly from the BehaviorSubject
    const currentAuthState = (this.authService as any).isAuthenticatedSubject.value;
    
    console.log('🔐 [Modal] Current auth state:', currentAuthState);

    if (!currentAuthState) {
      this.errorMessage = '❌ You must be logged in to add a recipe. Please login first.';
      return;
    }

    this.submitRecipe();
  }

  private submitRecipe(): void {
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

      console.log('📤 Modal Submitting recipe:', JSON.stringify(recipeData, null, 2));

      this.recipeService.addRecipe(recipeData);
      
      // Wait for response and close on success
      let attempts = 0;
      const checkInterval = setInterval(() => {
        attempts++;
        // If still loading, wait
        if (this.isLoading) {
          return;
        }
        // If no error and not loading, success
        if (!this.errorMessage && !this.isLoading) {
          console.log('✅ Recipe added - closing modal');
          this.form.reset();
          this.photoPreview = null;
          this.onSuccess.emit();
          this.close();
          clearInterval(checkInterval);
        }
        // Stop trying after 10 seconds
        if (attempts > 100) {
          clearInterval(checkInterval);
        }
      }, 100);
    } catch (error: any) {
      console.error('Modal Error:', error);
      this.errorMessage = error.message || 'An unexpected error occurred. Please try again.';
    }
  }

  close(): void {
    this.form.reset();
    this.photoPreview = null;
    this.errorMessage = null;
    this.onClose.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}
