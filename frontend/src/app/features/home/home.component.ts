import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DataService, ServiceItem } from '../../core/services/data.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero-section">
      <div class="container hero-content anim-fade-in">
        <h1>Find and Book the Best <span>Local Services</span></h1>
        <p>From plumbing to electrical, find trusted professionals in your area. Quick, reliable, and secure bookings.</p>
        <div class="hero-btns">
          <a routerLink="/services" class="btn btn-primary btn-lg">Explore All Services</a>
          <a routerLink="/auth/register" class="btn btn-outline btn-lg">Become a Vendor</a>
        </div>
      </div>
    </section>

    <section class="categories-section page-container">
      <div class="container">
        <div class="section-header">
          <h2>Browse by Category</h2>
          <p>Find exactly what you're looking for</p>
        </div>
        
        <div class="category-grid">
          @for (c of categories(); track c.id) {
            <a [routerLink]="['/services']" [queryParams]="{ category: c.name }" class="category-card card shadow-md">
              <div class="category-icon">{{getCategoryIcon(c.name)}}</div>
              <h3>{{c.name}}</h3>
              <p class="text-muted">Explore specialized {{c.name}} pros</p>
            </a>
          }
        </div>
      </div>
    </section>

    <section class="latest-services-section page-container bg-light">
      <div class="container">
        <div class="section-header">
          <h2>Latest Services</h2>
          <p>Recently added by our top vendors</p>
        </div>
        
        <div class="service-grid">
          @for (s of latestServices(); track s.id) {
            <div class="service-card card shadow-md anim-fade-in">
              <div class="service-badge">{{s.category_name}}</div>
              <h3>{{s.title}}</h3>
              <p class="service-desc text-muted">{{s.description | slice:0:80}}...</p>
              <div class="service-footer">
                <span class="price">\${{s.price}}</span>
                <a [routerLink]="['/services', s.id]" class="btn btn-outline btn-sm">Details</a>
              </div>
            </div>
          }
        </div>
        
        <div class="cta-section text-center" style="margin-top: 4rem;">
            <a routerLink="/services" class="btn btn-primary">View All Services</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero-section { padding: 8rem 0; background: radial-gradient(circle at top right, #eff6ff 0%, #ffffff 100%); text-align: center; border-bottom: 1px solid var(--border); }
    .hero-content h1 { font-size: 4rem; margin-bottom: 1.5rem; line-height: 1.1; }
    .hero-content h1 span { color: #3b82f6; }
    .hero-content p { font-size: 1.25rem; color: #64748b; max-width: 650px; margin: 0 auto 2.5rem; }
    .hero-btns { display: flex; gap: 1rem; justify-content: center; }
    .btn-lg { padding: 1rem 2rem; font-size: 1.1rem; }
    
    .bg-light { background: #f8fafc; }
    .category-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
    .category-card { text-align: center; text-decoration: none; transition: transform 0.3s ease; }
    .category-card:hover { transform: translateY(-8px); border-color: var(--primary); }
    .category-icon { font-size: 3rem; margin-bottom: 1rem; }
    .category-card h3 { font-size: 1.25rem; margin-bottom: 0.5rem; }

    .service-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; }
    .service-card { position: relative; display: flex; flex-direction: column; justify-content: space-between; }
    .service-badge { background: #eff6ff; color: #3b82f6; padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; width: fit-content; margin-bottom: 1rem; }
    .service-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 1rem; margin-top: 1rem; }
    .price { font-size: 1.5rem; font-weight: 800; color: #1e293b; }
    
    @media (max-width: 768px) {
      .hero-content h1 { font-size: 2.75rem; }
      .hero-btns { flex-direction: column; }
    }
  `]
})
export class HomeComponent {
  data = inject(DataService);
  categories = signal<any[]>([]);
  latestServices = signal<ServiceItem[]>([]);

  ngOnInit() {
    this.data.getCategories().subscribe((res: any) => this.categories.set(res.data));
    this.data.getServices({ limit: 3 }).subscribe((res: any) => this.latestServices.set(res.data.services));
  }

  getCategoryIcon(name: string): string {
    const icons: any = {
      'Plumbing': '🚰',
      'Electrical': '⚡',
      'Cleaning': '🧹',
      'Carpentry': '🪚',
      'Painting': '🎨'
    };
    return icons[name] || '🛠️';
  }
}
