import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toastsSignal(); track toast.id) {
        <div class="toast-item" [ngClass]="toast.type" (click)="toastService.remove(toast.id)">
          <div class="toast-icon">{{ getIcon(toast.type) }}</div>
          <p class="toast-message">{{ toast.message }}</p>
          <button class="toast-close">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      pointer-events: none;
    }

    .toast-item {
      pointer-events: auto;
      min-width: 300px;
      max-width: 400px;
      padding: 1rem 1.25rem;
      border-radius: 12px;
      background: #ffffff;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      cursor: pointer;
      position: relative;
      animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      transition: all 0.2s ease;
      border-left: 5px solid transparent;
    }

    .toast-item:hover {
      transform: translateX(-5px);
    }

    .toast-item.success { border-left-color: #10b981; }
    .toast-item.error   { border-left-color: #ef4444; }
    .toast-item.info    { border-left-color: #3b82f6; }

    .toast-icon { font-size: 1.25rem; }
    .toast-message { flex-grow: 1; font-size: 0.9375rem; font-weight: 500; color: #1e293b; margin: 0; }
    .toast-close { background: none; border: none; font-size: 1.25rem; color: #94a3b8; cursor: pointer; padding: 0 0.5rem; }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(100%); }
      to { opacity: 1; transform: translateX(0); }
    }

    @media (max-width: 480px) {
      .toast-container { left: 1rem; right: 1rem; top: 1rem; }
      .toast-item { min-width: auto; }
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);

  getIcon(type: string) {
    switch (type) {
      case 'success': return '✅';
      case 'error':   return '❌';
      case 'info':    return 'ℹ️';
      default:        return '🔔';
    }
  }
}
