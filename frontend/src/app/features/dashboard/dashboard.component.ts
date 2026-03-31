import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { DataService, ServiceItem } from '../../core/services/data.service';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  auth = inject(AuthService);
  data = inject(DataService);
  toast = inject(ToastService);

  bookings = signal<any[]>([]);
  myServices = signal<any[]>([]);
  recommendations = signal<ServiceItem[]>([]);
  categories = signal<any[]>([]);
  loading = false;

  // Modal State
  modalOpen = signal(false);
  modalConfig = { title: '', message: '', actionLabel: '', action: () => {} };

  newService = { title: '', categoryId: '', price: '', description: '', durationMinutes: 60 };

  ngOnInit() {
    this.refresh();
    this.loadCategories();
    if (this.auth.userSignal()?.role === 'VENDOR') {
      this.loadMyServices();
    }
    if (this.auth.userSignal()?.role === 'CUSTOMER') {
      this.loadRecommendations();
    }
  }

  loadRecommendations() {
    this.data.getRecommendations().subscribe((res: any) => this.recommendations.set(res.data));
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
    this.modalConfig = {
      title: 'Cancel Booking?',
      message: 'This action cannot be undone. Are you sure you want to cancel this service?',
      actionLabel: 'Cancel it',
      action: () => {
        this.data.cancelBooking(id).subscribe({
          next: () => {
            this.refresh();
            this.toast.info('Booking cancelled.');
            this.closeModal();
          },
          error: (err) => {
            this.toast.error(err.error?.message || 'Failed to cancel booking.');
            this.closeModal();
          }
        });
      }
    };
    this.modalOpen.set(true);
  }

  toggleServiceStatus(service: any) {
    const isArchiving = service.is_active;
    this.modalConfig = {
      title: isArchiving ? 'Archive Service?' : 'Restore Service?',
      message: isArchiving 
        ? 'This will hide the service from public view. You can restore it later if needed.' 
        : 'This will make the service visible to customers again.',
      actionLabel: isArchiving ? 'Archive' : 'Restore',
      action: () => {
        const obs = isArchiving 
          ? this.data.disableService(service.id) 
          : this.data.enableService(service.id);
          
        obs.subscribe({
          next: () => {
            this.loadMyServices();
            this.toast.info(isArchiving ? 'Service archived.' : 'Service restored!');
            this.closeModal();
          },
          error: (err) => {
            this.toast.error(err.error?.message || 'Failed to update service status.');
            this.closeModal();
          }
        });
      }
    };
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
  }

  executeModalAction() {
    this.modalConfig.action();
  }
}
