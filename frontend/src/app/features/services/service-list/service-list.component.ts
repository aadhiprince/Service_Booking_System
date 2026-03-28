import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { DataService, ServiceItem } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-service-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container page-container">
      <div class="header-section anim-fade-in">
        <h1>Explore Services</h1>
        <p>Find trusted local professionals for your next project.</p>
      </div>

      <div class="search-box card glass shadow-md">
        <div class="search-grid">
          <div class="form-group no-margin">
            <input 
              type="text" 
              placeholder="🔍 Search services (e.g. Master Plumbing)..." 
              [(ngModel)]="searchQuery" 
              (input)="onSearchChange($event)"
            >
          </div>
          <div class="form-group no-margin">
            <select [(ngModel)]="selectedCategory" (change)="loadServices()">
              <option value="">All Categories</option>
              @for (c of categories(); track c.id) {
                <option [value]="c.name">{{c.name}}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <div class="results-info">
        @if (services().length > 0) {
          <p>{{services().length}} services available for you.</p>
        }
      </div>

      <div class="service-grid">
        @for (item of services(); track item.id) {
          <div class="service-card card shadow-md anim-fade-in">
            <div class="card-header">
              <span class="service-badge">{{item.category_name}}</span>
              <span class="price-badge">\${{item.price}}</span>
            </div>
            <h3>{{item.title}}</h3>
            <p class="service-desc text-muted">{{item.description | slice:0:100}}...</p>
            
            <div class="vendor-meta">
               <div class="avatar-small">{{item.vendor_name[0]}}</div>
               <span>By <b>{{item.vendor_name}}</b></span>
            </div>
            
            <a [routerLink]="['/services', item.id]" class="btn btn-primary btn-block">Details & Booking</a>
          </div>
        } @empty {
          <div class="empty-state card glass">
            <h2>No services found</h2>
            <p class="text-muted">Try adjusting your search or category filter.</p>
            <button class="btn btn-outline" (click)="resetFilters()">Clear Filters</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .search-box { margin-bottom: 3rem; padding: 2rem; border-radius: 20px; }
    .search-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; align-items: center; }
    .no-margin { margin-bottom: 0; }
    .results-info { margin-bottom: 1.5rem; color: #64748b; font-weight: 500; }
    
    .service-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 2rem; }
    .service-card { display: flex; flex-direction: column; transition: transform 0.2s; }
    .service-card:hover { transform: translateY(-5px); }
    
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .service-badge { background: #eff6ff; color: #3b82f6; padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
    .price-badge { font-weight: 800; font-size: 1.25rem; color: #1e293b; }
    
    .service-desc { font-size: 0.95rem; margin-bottom: 1.5rem; flex-grow: 1; }
    .vendor-meta { display: flex; align-items: center; gap: 0.75rem; padding-top: 1rem; margin-bottom: 1.5rem; border-top: 1px solid #f1f5f9; color: #64748b; font-size: 0.9rem; }
    .avatar-small { width: 24px; height: 24px; background: #3b82f6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; }
    
    .empty-state { text-align: center; padding: 5rem 2rem; grid-column: 1 / -1; }
    .empty-state h2 { margin-bottom: 0.5rem; }
    .empty-state p { margin-bottom: 2rem; }
    
    @media (max-width: 768px) {
      .search-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ServiceListComponent {
  private data = inject(DataService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);

  services = signal<ServiceItem[]>([]);
  categories = signal<any[]>([]);
  
  searchQuery = '';
  selectedCategory = '';
  private searchSubject = new Subject<string>();

  ngOnInit() {
    // Role Strictness: Vendors cannot browse explorer
    if (this.auth.userSignal()?.role === 'VENDOR') {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.data.getCategories().subscribe((res: any) => this.categories.set(res.data));
    
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategory = params['category'];
      }
      this.loadServices();
    });

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => this.loadServices());
  }

  loadServices() {
    this.data.getServices({ 
      category: this.selectedCategory, 
      search: this.searchQuery 
    }).subscribe((res: any) => {
      this.services.set(res.data.services);
    });
  }

  onSearchChange(event: any) {
    this.searchSubject.next((event.target as HTMLInputElement).value);
  }

  resetFilters() {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.loadServices();
  }
}
