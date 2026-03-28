import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService, ServiceItem } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container page-container">
      <div class="detail-grid">
        <!-- Main Content -->
        <div class="main-content anim-fade-in" *ngIf="service()">
          <nav class="breadcrumb">
            <a routerLink="/services">Services</a> / {{service()?.category_name}}
          </nav>
          
          <div class="service-header card glass">
            <div class="badge-row">
              <span class="badge">{{service()?.category_name}}</span>
              <span class="badge duration-badge">🕒 {{service()?.duration_minutes}} mins</span>
              <span class="status-badge" *ngIf="service()?.is_active">Live</span>
            </div>
            <h1>{{service()?.title}}</h1>
            <p class="vendor-info">Expertise by <b>{{service()?.vendor_name}}</b></p>
          </div>

          <div class="service-body">
            <h3>About this service</h3>
            <p class="description">{{service()?.description}}</p>
          </div>
        </div>

        <!-- Booking Sidebar -->
        <div class="sidebar anim-slide-up" *ngIf="service()">
          <div class="booking-card card shadow-lg sticky-sidebar">
            <div class="price-header">
              <span class="price">\${{service()?.price}}</span>
              <span class="unit">per booking</span>
            </div>
            
            <div class="booking-form" *ngIf="auth.isLoggedIn(); else loginRequired">
              @if (auth.userSignal()?.role === 'CUSTOMER') {
                <div class="form-group">
                  <label>Select Date</label>
                  <input type="date" [(ngModel)]="bookingData.bookingDate" [min]="minDate" required>
                </div>
                <div class="form-group">
                  <label>Preferred Time</label>
                  <select [(ngModel)]="bookingData.timeSlot" required>
                    <option value="">Select Time Slot</option>
                    @for (time of timeSlots; track time) {
                      <option [value]="time">{{time}}</option>
                    }
                  </select>
                </div>
                <button 
                  class="btn btn-primary btn-block btn-lg" 
                  [disabled]="loading || !bookingData.bookingDate || !bookingData.timeSlot" 
                  (click)="bookNow()"
                >
                  {{ loading ? 'Securing Slot...' : 'Book Now' }}
                </button>
                <p class="secure-info">🔒 Secure checkout via ServiceBook</p>
              } @else {
                <div class="role-alert">
                  <p>Booking is exclusive to Customer accounts.</p>
                  <a routerLink="/dashboard" class="btn btn-outline btn-block">Go to Dashboard</a>
                </div>
              }
            </div>

            <ng-template #loginRequired>
              <div class="login-prompt">
                <p>Login as a customer to book this service.</p>
                <a routerLink="/auth/login" class="btn btn-primary btn-block">Login to Book</a>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 3rem; margin-top: 2rem; }
    .breadcrumb { font-size: 0.85rem; color: #64748b; margin-bottom: 1rem; }
    .service-header { border-radius: 20px; margin-bottom: 2rem; }
    .badge-row { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    .badge { background: #eff6ff; color: #3b82f6; padding: 4px 12px; border-radius: 20px; font-weight: 700; font-size: 0.75rem; }
    .status-badge { background: #dcfce7; color: #15803d; padding: 4px 12px; border-radius: 20px; font-weight: 700; font-size: 0.75rem; }
    .duration-badge { background: #f1f5f9; color: #475569; }
    .vendor-info { color: #64748b; margin-top: 0.5rem; }
    .description { line-height: 1.8; color: #334155; font-size: 1.1rem; white-space: pre-line; }

    .booking-card { padding: 2rem; border-radius: 20px; position: sticky; top: 100px; }
    .price-header { display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid #f1f5f9; }
    .price { font-size: 2rem; font-weight: 800; color: #1e293b; }
    .unit { color: #64748b; font-weight: 500; }
    .secure-info { text-align: center; font-size: 0.75rem; color: #94a3b8; margin-top: 1rem; }
    
    .role-alert, .login-prompt { padding: 1.5rem; background: #f8fafc; border-radius: 12px; text-align: center; color: #64748b; border: 1px solid var(--border); }
    .login-prompt p, .role-alert p { margin-bottom: 1.25rem; font-weight: 600; font-size: 0.95rem; color: #1e293b; }

    @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } .booking-card { position: static; } }
  `]
})
export class ServiceDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private data = inject(DataService);
  auth = inject(AuthService);
  toast = inject(ToastService);

  service = signal<any>(null);
  loading = false;
  minDate = new Date().toISOString().split('T')[0];

  timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  bookingData = {
    bookingDate: '',
    timeSlot: ''
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.data.getServiceById(id).subscribe((res: any) => {
        this.service.set(res.data);
      });
    }
  }

  bookNow() {
    const s = this.service();
    if (!s) return;

    this.loading = true;
    const data = {
      serviceId: s.id,
      bookingDate: this.bookingData.bookingDate,
      timeSlot: this.bookingData.timeSlot,
      amount: s.price
    };

    this.data.createBooking(data).subscribe({
      next: () => {
        this.toast.success('🎉 Booking successful! Check your dashboard for details.');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Booking failed. Please try again.');
      }
    });
  }
}
