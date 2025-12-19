import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { ToastService } from './toast.service';
import { tap } from 'rxjs/operators';

interface LoginRequest {
  username: string;
  password: string;
}

interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Direct URL - will be intercepted with credentials
  private apiUrl = 'http://localhost:8080/api/auth';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private toastService: ToastService
  ) {
    this.checkAuthStatus();
  }

  private checkAuthStatus(): void {
    this.http.get<{ authenticated: boolean }>(`${this.apiUrl}/status`, { 
      withCredentials: true 
    }).subscribe(
      response => {
        console.log('✅ Auth Status:', response.authenticated);
        this.isAuthenticatedSubject.next(response.authenticated);
      },
      error => {
        console.error('❌ Auth Status Check Error:', error);
        // Don't set to false on error - keep current state
      }
    );
  }

  login(username: string, password: string): Observable<any> {
    console.log('🔐 Attempting login for user:', username);
    return this.http.post(`${this.apiUrl}/login`, { username, password }, {
      withCredentials: true
    }).pipe(
      tap(response => {
        console.log('✅ Login successful:', response);
        this.toastService.success(`🎉 Welcome back, ${username}!`);
        this.isAuthenticatedSubject.next(true);
        console.log('🔐 Auth state set to: TRUE - User will stay logged in');
      })
    );
  }

  signup(username: string, email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/signup`, { username, email, password }, {
      withCredentials: true
    }).pipe(
      tap(response => {
        console.log('✅ Signup successful:', response);
        this.toastService.success(`🎊 Account created successfully, ${username}!`);
        this.isAuthenticatedSubject.next(true);
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, {
      withCredentials: true
    }).pipe(
      tap(response => {
        console.log('✅ Logout successful');
        this.toastService.success('👋 Logged out successfully');
        this.isAuthenticatedSubject.next(false);
      })
    );
  }

  isAuthenticated(): Observable<boolean> {
    return this.isAuthenticated$;
  }

  setAuthenticated(value: boolean): void {
    console.log('🔐 Setting authenticated state to:', value);
    this.isAuthenticatedSubject.next(value);
  }
}
