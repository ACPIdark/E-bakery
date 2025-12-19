import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  icon: string;
  duration: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts$ = new BehaviorSubject<Toast[]>([]);
  private toastCounter = 0;

  getToasts(): Observable<Toast[]> {
    return this.toasts$.asObservable();
  }

  success(message: string, duration: number = 3000): void {
    this.addToast(message, 'success', '✓', duration);
  }

  error(message: string, duration: number = 4000): void {
    this.addToast(message, 'error', '✕', duration);
  }

  info(message: string, duration: number = 3000): void {
    this.addToast(message, 'info', 'ℹ', duration);
  }

  warning(message: string, duration: number = 3500): void {
    this.addToast(message, 'warning', '⚠', duration);
  }

  private addToast(message: string, type: 'success' | 'error' | 'info' | 'warning', icon: string, duration: number): void {
    const id = `toast-${++this.toastCounter}`;
    const toast: Toast = { id, message, type, icon, duration };

    const currentToasts = this.toasts$.value;
    this.toasts$.next([...currentToasts, toast]);

    setTimeout(() => {
      this.removeToast(id);
    }, duration);
  }

  removeToast(id: string): void {
    const currentToasts = this.toasts$.value;
    this.toasts$.next(currentToasts.filter(t => t.id !== id));
  }

  clearAll(): void {
    this.toasts$.next([]);
  }
}
