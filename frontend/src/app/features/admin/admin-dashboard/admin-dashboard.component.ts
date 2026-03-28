import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../core/services/data.service';
import { ToastService } from '../../../core/services/toast.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container page-container">
      <div class="header-section anim-fade-in">
        <h1>Admin Control Center</h1>
        <p>Monitor system health and manage platform participants.</p>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid mb-4">
        <div class="card stat-card shadow-sm">
          <span class="stat-label">Total Users</span>
          <span class="stat-value">{{ stats()?.totalUsers || 0 }}</span>
        </div>
        <div class="card stat-card shadow-sm">
          <span class="stat-label">Active Services</span>
          <span class="stat-value">{{ stats()?.totalServices || 0 }}</span>
        </div>
        <div class="card stat-card shadow-sm">
          <span class="stat-label">Active Jobs</span>
          <span class="stat-value text-primary">{{ stats()?.activeBookings || 0 }}</span>
        </div>
        <div class="card stat-card shadow-sm">
          <span class="stat-label">Lifetime Bookings</span>
          <span class="stat-value">{{ stats()?.totalBookings || 0 }}</span>
        </div>
        <div class="card stat-card shadow-sm primary">
          <span class="stat-label">Total Revenue</span>
          <span class="stat-value">\${{ (stats()?.totalRevenue || 0) | number:'1.2-2' }}</span>
        </div>
        <div class="card stat-card shadow-sm accent">
          <span class="stat-label">Admin Commission</span>
          <span class="stat-value">\${{ (stats()?.totalCommission || 0) | number:'1.2-2' }}</span>
        </div>
        <div class="card stat-card shadow-sm">
          <span class="stat-label">Vendor Earnings</span>
          <span class="stat-value">\${{ (stats()?.totalVendorEarning || 0) | number:'1.2-2' }}</span>
        </div>
        <div class="card stat-card shadow-sm success">
          <span class="stat-label">Completed Jobs</span>
          <span class="stat-value text-success">{{ stats()?.totalCompleted || 0 }}</span>
        </div>
      </div>

      <!-- NEW: Completed Jobs History (Moved up for visibility) -->
      <div class="card shadow-md mb-4 anim-slide-up" style="animation-delay: 0.1s">
         <div class="section-title">
          <h3>📜 Completed Jobs History</h3>
          <p>Real-time audit of platform revenue and job fulfillment.</p>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Job Details</th>
                <th>Vendor</th>
                <th>Customer</th>
                <th>Revenue</th>
                <th>Commission</th>
              </tr>
            </thead>
            <tbody>
              @for (b of (stats()?.recentCompleted || []); track b.id) {
                <tr>
                  <td><b>{{ b.service_title }}</b><br><small class="text-muted">{{ b.booking_date }}</small></td>
                  <td>{{ b.vendor_name }}</td>
                  <td>{{ b.customer_name }}</td>
                  <td><b style="color:#16a34a">\${{ (b.booking_amount || 0) | number:'1.2-2' }}</b></td>
                  <td><small style="color:#7c3aed">\${{ (b.commission_amount || 0) | number:'1.2-2' }}</small></td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="text-center p-8 text-muted">No completed jobs yet. Keep pushing! 🚀</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="management-grid anim-slide-up" style="animation-delay: 0.2s">
        <!-- Vendor Moderation -->
        <div class="card shadow-md">
          <div class="section-title">
            <h3>🛡️ Vendor Moderation</h3>
            <p>Approve or suspend service providers.</p>
          </div>
          
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Vendor Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (v of vendors(); track v.id) {
                  <tr>
                    <td><b>{{ v.name }}</b></td>
                    <td>{{ v.email }}</td>
                    <td><span class="badge" [class]="v.status">{{ v.status }}</span></td>
                    <td>
                      @if (v.status === 'PENDING') {
                        <button class="btn btn-success btn-xs" (click)="approve(v.id)">Approve</button>
                      }
                      @if (v.status !== 'SUSPENDED') {
                        <button class="btn btn-danger btn-xs" (click)="suspend(v.id)">Suspend</button>
                      } @else {
                        <button class="btn btn-outline btn-xs" (click)="approve(v.id)">Re-Activate</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="text-center p-4">No vendors found.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- User List Brief -->
        <div class="card shadow-md">
           <div class="section-title">
            <h3>👥 Recent Users</h3>
            <p>Overview of all registered platform roles.</p>
          </div>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (u of users(); track u.id) {
                  <tr>
                    <td>{{ u.name }}</td>
                    <td><small class="role-chip">{{ u.role }}</small></td>
                    <td><span class="text-xs">{{ u.status }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- NEW: Category Creation -->
        <div class="card shadow-md">
           <div class="section-title">
            <h3>📂 Platform Taxonomy</h3>
            <p>Create new service categories for vendors.</p>
          </div>
          
          <form (ngSubmit)="createCategory()" class="admin-form">
            <div class="form-group">
              <label>Category Name</label>
              <input type="text" [(ngModel)]="catName" name="catName" placeholder="e.g. Electrician" required>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea [(ngModel)]="catDesc" name="catDesc" rows="3" placeholder="Brief details..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Add Category</button>
          </form>
        </div>
      </div>

      <!-- NEW: Professional Confirmation Modal -->
      @if (pendingAction()) {
        <div class="modal-overlay anim-fade-in" (click)="cancelAction()">
          <div class="modal-content anim-slide-up" (click)="$event.stopPropagation()">
            <div class="modal-header">
               <h3>⚠️ Confirmation Required</h3>
            </div>
            <div class="modal-body">
              <p>Are you 100% sure you want to <b>{{ pendingAction().type }}</b> this vendor?</p>
              <div class="vendor-brief">
                 <small>ID: {{ pendingAction().id }}</small>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-outline" (click)="cancelAction()">No, Cancel</button>
              <button class="btn btn-danger" (click)="confirmAction()">Yes, Proceed</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
    .stat-card { padding: 1.5rem; text-align: center; display: flex; flex-direction: column; gap: 0.5rem; transition: transform 0.2s; }
    .stat-card:hover { transform: translateY(-5px); }
    .stat-card.primary { background: var(--primary); color: white; border: none; }
    .stat-card.primary .stat-label { color: rgba(255,255,255,0.8); }
    .stat-card.primary .stat-value { color: white; }
    .stat-label { font-size: 0.85rem; font-weight: 700; color: var(--text-light); text-transform: uppercase; letter-spacing: 0.05em; }
    .stat-value { font-size: 2.25rem; font-weight: 800; color: var(--text-dark); }
    
    .management-grid { display: grid; grid-template-columns: 3fr 2fr; gap: 1.5rem; margin-top: 2rem; }
    .section-title { margin-bottom: 1.5rem; }
    .section-title h3 { margin-bottom: 0.25rem; font-size: 1.25rem; }
    .section-title p { color: var(--text-light); font-size: 0.9rem; }

    .badge { padding: 4px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 700; }
    .badge.PENDING { background: #fffbeb; color: #b45309; }
    .badge.APPROVED { background: #f0fdf4; color: #15803d; }
    .badge.SUSPENDED { background: #fef2f2; color: #b91c1c; }
    .btn-xs { font-size: 0.75rem; padding: 4px 10px; margin-right: 5px; }
    .role-chip { background: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-weight: 700; color: #475569; letter-spacing: 0.025em; font-size: 0.7rem; }
    .mb-4 { margin-bottom: 2rem; }
    .text-primary { color: var(--primary); }
    .full-width { grid-column: span 2; }
 
    @media (max-width: 1024px) { .management-grid { grid-template-columns: 1fr; } .full-width { grid-column: auto; } }
    
    .anim-fade-in { animation: fadeIn 0.5s ease-out forwards; }
    .anim-slide-up { opacity: 0; animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }

    /* Modal Styles */
    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
    .modal-content { background: white; padding: 2.5rem; border-radius: 1.5rem; width: 90%; max-width: 450px; box-shadow: 0 40px 100px rgba(0,0,0,0.2); }
    .modal-header h3 { margin: 0; font-size: 1.5rem; color: #1e293b; }
    .modal-body { margin: 1.5rem 0 2rem; }
    .modal-body p { color: #64748b; font-size: 1.1rem; }
    .vendor-brief { background: #f8fafc; padding: 0.75rem; border-radius: 0.5rem; margin-top: 1rem; border: 1px dashed #cbd5e1; }
    .modal-footer { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  `]
})
export class AdminDashboardComponent {
  data = inject(DataService);
  toast = inject(ToastService);

  stats = signal<any>(null);
  users = signal<any[]>([]);
  vendors = signal<any[]>([]);
  completedBookings = signal<any[]>([]);

  pendingAction = signal<any>(null); // { id: string, type: string }

  catName = '';
  catDesc = '';

  ngOnInit() {
    this.refreshAll();
  }

  refreshAll() {
    // 1. Fetch Dashboard Stats
    this.data.getAdminDashboard().subscribe({
      next: (res) => this.stats.set(res.data),
      error: (err) => this.toast.error('Stats loading failed')
    });

    // 2. Fetch Users List
    this.data.getAdminUsers().subscribe({
      next: (res) => this.users.set(res.data),
      error: (err) => this.toast.error('Users loading failed')
    });

    // 3. Fetch Vendors List
    this.data.getAdminVendors().subscribe({
      next: (res) => this.vendors.set(res.data),
      error: (err) => this.toast.error('Vendors loading failed')
    });
  }

  approve(id: string) {
    this.pendingAction.set({ id, type: 'APPROVE' });
  }

  suspend(id: string) {
    this.pendingAction.set({ id, type: 'SUSPEND' });
  }

  cancelAction() {
    this.pendingAction.set(null);
  }

  confirmAction() {
    const action = this.pendingAction();
    if (!action) return;

    const request = action.type === 'APPROVE' 
      ? this.data.approveVendor(action.id)
      : this.data.suspendVendor(action.id);

    request.subscribe({
      next: () => {
        const msg = action.type === 'APPROVE' ? 'Vendor account approved.' : 'Vendor account suspended.';
        this.toast.info(msg);
        this.pendingAction.set(null);
        this.refreshAll();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Action failed');
        this.pendingAction.set(null);
      }
    });
  }

  createCategory() {
    if (!this.catName) {
      this.toast.error('Category name is required.');
      return;
    }
    this.data.createCategory({ name: this.catName, description: this.catDesc }).subscribe({
      next: () => {
        this.toast.success('Category created successfully.');
        this.catName = '';
        this.catDesc = '';
      },
      error: (err) => this.toast.error(err.error?.message || 'Creation failed')
    });
  }
}
