import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { DataService, ServiceItem } from '../../core/services/data.service';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container page-container">
      <div class="header-section anim-fade-in">
        <h1>Welcome, {{ auth.userSignal()?.name }}!</h1>
        <p>You are logged in as a <b>{{ auth.userSignal()?.role }}</b></p>
      </div>

      <div class="grid">
        <!-- VENDOR: Creation Suite -->
        @if (auth.userSignal()?.role === 'VENDOR') {
          <div class="card glass shadow-md anim-slide-up">
            <div class="section-header-small">
              <h3>🚀 Launch Service</h3>
              <p class="text-muted">Put your skills on the market.</p>
            </div>
            
            <form (ngSubmit)="createService()">
              <div class="form-group">
                <label>Title</label>
                <input type="text" [(ngModel)]="newService.title" name="title" placeholder="e.g. Master Plumbing" required>
              </div>
              
              <div class="form-grid">
                <div class="form-group">
                  <label>Category</label>
                  <select [(ngModel)]="newService.categoryId" name="categoryId" required>
                    <option value="">Select one...</option>
                    @for (c of categories(); track c.id) {
                      <option [value]="c.id">{{c.name}}</option>
                    }
                  </select>
                </div>
                <div class="form-group">
                  <label>Duration (Mins)</label>
                  <input type="number" [(ngModel)]="newService.durationMinutes" name="durationMinutes" placeholder="60" required>
                </div>
                <div class="form-group">
                  <label>Price ($)</label>
                  <input type="number" [(ngModel)]="newService.price" name="price" placeholder="0.00" required>
                </div>
              </div>

              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="newService.description" name="description" rows="4"></textarea>
              </div>

              <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
                {{ loading ? 'Publishing...' : 'Publish' }}
              </button>
            </form>
          </div>

          <div class="card shadow-md anim-slide-up">
             <h3>📂 My Services</h3>
             <div class="service-list-dashboard">
                @for (s of myServices(); track s.id) {
                   <div class="dashboard-item">
                      <div>
                        <b>{{s.title}}</b>
                        <div class="text-sm text-muted">{{s.category_name}} • \${{s.price}}</div>
                      </div>
                      <button class="btn btn-outline btn-sm" (click)="disableService(s.id)">Archive</button>
                   </div>
                } @empty {
                   <p class="text-center text-muted p-4">You haven't listed any services yet.</p>
                }
             </div>
          </div>
        }

        <!-- Bookings Table -->
        <div class="card full-width shadow-md anim-slide-up" style="animation-delay: 0.1s">
          <div class="section-header-small">
            <h3>🗓️ Booking Management</h3>
            <p class="text-muted">Track and manage service requests.</p>
          </div>
          
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>{{ auth.userSignal()?.role === 'VENDOR' ? 'Customer' : 'Vendor' }}</th>
                  <th>Date & Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (b of bookings(); track b.id) {
                  <tr>
                    <td><b>{{b.service_title}}</b></td>
                    <td>{{b.other_party_name}}</td>
                    <td>{{b.booking_date}} &#64; {{b.time_slot}}</td>
                    <td>\${{b.booking_amount}}</td>
                    <td><span class="badge" [class]="b.status">{{b.status}}</span></td>
                    <td class="table-actions">
                      @if (auth.userSignal()?.role === 'VENDOR' && b.status === 'PENDING') {
                        <button class="btn btn-success btn-xs" (click)="updateStatus(b.id, 'ACCEPTED')">Accept</button>
                        <button class="btn btn-danger btn-xs" (click)="updateStatus(b.id, 'REJECTED')">Reject</button>
                      } @else if (auth.userSignal()?.role === 'VENDOR' && b.status === 'ACCEPTED') {
                        <button class="btn btn-success btn-xs" (click)="updateStatus(b.id, 'COMPLETED')">Complete Job</button>
                      } @else if (auth.userSignal()?.role === 'CUSTOMER' && b.status === 'PENDING') {
                        <button class="btn btn-outline btn-xs" (click)="cancelBooking(b.id)">Cancel</button>
                      } @else {
                        <span class="text-muted text-xs">No actions</span>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="p-8 text-center text-muted">No bookings found yet.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    .full-width { grid-column: span 2; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .section-header-small { margin-bottom: 2rem; }
    .section-header-small h3 { font-size: 1.5rem; margin-bottom: 0.25rem; }
    
    .dashboard-item { padding: 1rem; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
    .dashboard-item:last-child { border-bottom: none; }
    
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; }
    .badge.PENDING { background: #fffbeb; color: #b45309; }
    .badge.ACCEPTED { background: #f0fdf4; color: #15803d; }
    .badge.COMPLETED { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
    .badge.REJECTED { background: #fef2f2; color: #b91c1c; }
    .badge.CANCELLED { background: #f1f5f9; color: #475569; }

    .btn-xs { font-size: 0.7rem; padding: 4px 8px; margin-right: 4px; }
    .text-sm { font-size: 0.85rem; }
    .text-xs { font-size: 0.75rem; }
    
    @media (max-width: 1024px) { .grid { grid-template-columns: 1fr; } .full-width { grid-column: auto; } }
  `]
})
export class DashboardComponent {
  auth = inject(AuthService);
  data = inject(DataService);
  toast = inject(ToastService);

  bookings = signal<any[]>([]);
  myServices = signal<any[]>([]);
  categories = signal<any[]>([]);
  loading = false;

  newService = { title: '', categoryId: '', price: '', description: '', durationMinutes: 60 };

  ngOnInit() {
    this.refresh();
    this.loadCategories();
    if (this.auth.userSignal()?.role === 'VENDOR') {
      this.loadMyServices();
    }
  }

  refresh() {
    this.data.getMyBookings().subscribe((res: any) => this.bookings.set(res.data));
  }

  loadMyServices() {
    this.data.getMyServices()?.subscribe((res: any) => this.myServices.set(res.data));
  }

  loadCategories() {
    this.data.getCategories().subscribe((res: any) => this.categories.set(res.data));
  }

  createService() {
    if (!this.newService.title || !this.newService.categoryId || !this.newService.price) {
      this.toast.error('Please fill out all required fields.');
      return;
    }
    this.loading = true;
    this.data.createService(this.newService).subscribe({
      next: () => {
        this.loading = false;
        this.newService = { title: '', categoryId: '', price: '', description: '', durationMinutes: 60 };
        this.loadMyServices();
        this.toast.success('🚀 Service launched! It is now live.');
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Failed to launch service.');
      }
    });
  }

  updateStatus(id: string, status: string) {
    this.data.updateBookingStatus(id, status).subscribe({
      next: () => {
        this.refresh();
        this.toast.success(`Booking ${status.toLowerCase()}!`);
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to update status.')
    });
  }

  cancelBooking(id: string) {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.data.cancelBooking(id).subscribe({
        next: () => {
          this.refresh();
          this.toast.info('Booking cancelled.');
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to cancel booking.')
      });
    }
  }

  disableService(id: string) {
    if (confirm('Archive this service?')) {
      this.data.disableService(id).subscribe({
        next: () => {
          this.loadMyServices();
          this.toast.info('Service archived.');
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to archive service.')
      });
    }
  }
}
