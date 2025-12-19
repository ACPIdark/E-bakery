import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  form!: FormGroup;
  errorMessage: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.isLoading = true;
      const { username, password } = this.form.value;
      
      this.authService.login(username, password).subscribe(
        response => {
          console.log('✅ Login response:', response);
          this.isLoading = false;
          // Navigate after successful login - auth state is already updated by tap operator
          this.router.navigate(['/recipes']);
        },
        error => {
          this.isLoading = false;
          console.error('❌ Login error:', error);
          this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        }
      );
    }
  }
}
