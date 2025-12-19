import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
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
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.isLoading = true;
      const { username, email, password } = this.form.value;
      
      this.authService.signup(username, email, password).subscribe(
        response => {
          console.log('✅ Signup response:', response);
          this.isLoading = false;
          // Navigate after successful signup - auth state is already updated by tap operator
          this.router.navigate(['/recipes']);
        },
        error => {
          this.isLoading = false;
          console.error('❌ Signup error:', error);
          this.errorMessage = error.error?.message || 'Signup failed. Please try again.';
        }
      );
    }
  }
}
