import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2 class="auth-title">Create Account</h2>
        <p class="auth-subtitle">Join thousands of customers and vendors.</p>
        
        <div class="role-selector">
          <button 
            type="button" 
            (click)="user.role = 'CUSTOMER'" 
            [class.active]="user.role === 'CUSTOMER'" 
            class="role-btn">
            I'm a Customer
          </button>
          <button 
            type="button" 
            (click)="user.role = 'VENDOR'" 
            [class.active]="user.role === 'VENDOR'"
            class="role-btn">
            I'm a Vendor
          </button>
        </div>

        <form (ngSubmit)="onRegister()" #regForm="ngForm" class="auth-form">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" name="name" [(ngModel)]="user.name" class="form-input" placeholder="John Doe" required>
          </div>
          
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" name="email" [(ngModel)]="user.email" class="form-input" placeholder="john@example.com" required>
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" name="password" [(ngModel)]="user.password" class="form-input" placeholder="Min 6 characters" required minlength="6">
          </div>
          
          <button type="submit" [disabled]="!regForm.form.valid || loading" class="btn btn-primary auth-submit">
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>
        
        <p class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Login</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; justify-content: center; align-items: center; padding: 4rem 1.5rem; }
    .auth-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 3rem; width: 100%; max-width: 480px; box-shadow: var(--shadow-md); }
    .auth-title { margin-bottom: 0.5rem; font-size: 1.75rem; text-align: center; }
    .auth-subtitle { color: var(--text-light); text-align: center; margin-bottom: 1.5rem; }
    
    .role-selector { display: flex; gap: 0.5rem; margin-bottom: 2rem; background: var(--bg-main); padding: 0.25rem; border-radius: 10px; }
    .role-btn { flex: 1; padding: 0.75rem; border: none; background: transparent; cursor: pointer; border-radius: 8px; font-weight: 600; color: var(--text-light); transition: all 0.2s; font-family: inherit;}
    .role-btn.active { background: white; color: var(--primary); box-shadow: var(--shadow-sm); }
    
    .auth-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-input { padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid var(--border); font-size: 1rem; font-family: inherit; }
    .auth-submit { width: 100%; padding: 1rem; margin-top: 1rem; }
    .auth-footer { text-align: center; margin-top: 1.5rem; color: var(--text-light); font-size: 0.875rem; }
    .auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
  `]
})
export class RegisterComponent {
  user = { name: '', email: '', password: '', role: 'CUSTOMER' };
  loading = false;
  toast = inject(ToastService);
  auth = inject(AuthService);
  router = inject(Router);

  onRegister() {
    this.loading = true;
    const obs = this.user.role === 'VENDOR' ? this.auth.registerVendor(this.user) : this.auth.register(this.user);
    
    obs.subscribe({
      next: () => {
        this.toast.success('🎉 Registration successful! Please login.');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Registration failed. Please try again.');
      }
    });
  }
}
