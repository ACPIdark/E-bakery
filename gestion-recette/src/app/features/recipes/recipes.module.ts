import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { RecipesRoutingModule } from './recipes-routing.module';
import { RecipesListComponent } from './components/recipes-list/recipes-list.component';
import { RecipeDetailComponent } from './components/recipe-detail/recipe-detail.component';
import { RecipeFormComponent } from './components/recipe-form/recipe-form.component';
import { RecipeModalComponent } from '../../shared/recipe-modal/recipe-modal.component';

@NgModule({
  declarations: [
    RecipesListComponent,
    RecipeDetailComponent,
    RecipeFormComponent,
    RecipeModalComponent
  ],
  imports: [
    CommonModule,
    RecipesRoutingModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class RecipesModule { }
