import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminGuard } from './guards/admin.guard';
import { LoginComponent } from './features/auth/components/login/login.component';
import { SignupComponent } from './features/auth/components/signup/signup.component';
import { RecipeFormComponent } from './features/recipes/components/recipe-form/recipe-form.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { 
    path: 'recipes', 
    loadChildren: () => import('./features/recipes/recipes.module').then(m => m.RecipesModule) 
  },
  { 
    path: 'recipes/add', 
    component: RecipeFormComponent,
    canActivate: [AdminGuard]
  },
  { 
    path: 'recipes/:id/edit', 
    component: RecipeFormComponent,
    canActivate: [AdminGuard]
  },
  { path: '', redirectTo: '/recipes', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
