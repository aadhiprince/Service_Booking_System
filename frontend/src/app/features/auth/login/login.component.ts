import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { inject } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2 class="auth-title">Welcome Back</h2>
        <p class="auth-subtitle">Log in to manage your bookings and services.</p>
        
        <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="auth-form">
          <div class="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              name="email" 
              [(ngModel)]="creds.email" 
              class="form-input" 
              placeholder="name@example.com" 
              required>
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input 
              type="password" 
              name="password" 
              [(ngModel)]="creds.password" 
              class="form-input" 
              placeholder="••••••••" 
              required>
          </div>
          
          <button type="submit" [disabled]="!loginForm.form.valid || loading" class="btn btn-primary auth-submit">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
        
        <p class="auth-footer">
          Don't have an account? <a routerLink="/auth/register">Sign up</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 4rem 1.5rem;
    }
    .auth-card {
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 3rem;
      width: 100%;
      max-width: 440px;
      box-shadow: var(--shadow-md);
    }
    .auth-title { margin-bottom: 0.5rem; font-size: 1.75rem; text-align: center; }
    .auth-subtitle { color: var(--text-light); text-align: center; margin-bottom: 2.5rem; }
    .auth-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-input { 
      padding: 0.75rem 1rem; 
      border-radius: 8px; 
      border: 1px solid var(--border);
      font-size: 1rem;
      font-family: inherit;
    }
    .auth-submit { width: 100%; padding: 1rem; margin-top: 1rem; }
    .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-light); font-size: 0.875rem; }
    .auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
  `]
})
export class LoginComponent {
  auth = inject(AuthService);
  toast = inject(ToastService);
  creds = { email: '', password: '' };
  loading = false;

  onLogin() {
    this.loading = true;
    this.auth.login(this.creds).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('👋 Welcome back!');
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Login failed. Please check your credentials.');
      }
    });
  }
}
