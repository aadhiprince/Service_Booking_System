import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ToastComponent } from './features/shared/toast/toast.component';
import { AiAssistantComponent } from './shared/components/ai-assistant/ai-assistant.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, AiAssistantComponent],
  template: `
    <app-toast />
    <nav class="navbar">
      <div class="container nav-content">
        <a routerLink="/" class="logo">Service<span>Book</span></a>
        
        <div class="nav-links">
          @if (auth.userSignal()?.role === 'CUSTOMER') {
            <a routerLink="/services" routerLinkActive="active">Explore Services</a>
          }
          
          @if (auth.isLoggedIn()) {
            @if (auth.userSignal()?.role === 'ADMIN') {
               <a routerLink="/admin" routerLinkActive="active" class="admin-link">🛡️ Admin Center</a>
            } @else {
               <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            }
            <button class="btn btn-outline btn-sm" (click)="auth.logout()">Logout</button>
          } @else {
            <a routerLink="/auth/login" class="nav-btn">Login</a>
            <a routerLink="/auth/register" class="btn btn-primary btn-sm">Join</a>
          }
        </div>
      </div>
    </nav>

    <main>
      <router-outlet></router-outlet>
    </main>

    @if (auth.isLoggedIn()) {
      <app-ai-assistant />
    }

    <footer class="footer">
      <div class="container footer-content">
        <p>&copy; 2026 Service Booking System. All rights reserved.</p>
        <div class="footer-contact">
          <span>Support: <a href="mailto:aadhisaravanan47&#64;gmail.com">aadhisaravanan47&#64;gmail.com</a></span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .navbar {
      background: rgba(255, 255, 255, 0.8);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(226, 232, 240, 0.8);
      position: sticky;
      top: 0;
      z-index: 1000;
      padding: 1rem 0;
    }
    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo {
      font-size: 1.5rem;
      font-weight: 800;
      color: #1e293b;
      text-decoration: none;
    }
    .logo span { color: #3b82f6; }
    .nav-links {
      display: flex;
      gap: 2rem;
      align-items: center;
    }
    .nav-links a {
      color: #64748b;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: #3b82f6;
    }
    .nav-btn {
      color: #3b82f6 !important;
    }
    .admin-link {
        color: #b45309 !important;
        font-weight: 700 !important;
    }
    main {
      min-height: calc(100vh - 160px);
    }
    .footer {
      padding: 3rem 0;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #64748b;
      font-size: 0.9rem;
    }
    .footer-content {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
    }
    .footer-contact a {
      color: #3b82f6;
      text-decoration: none;
      font-weight: 500;
    }
  `]
})
export class AppComponent {
  auth = inject(AuthService);
}
