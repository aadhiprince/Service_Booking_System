import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category_name: string;
  vendor_name: string;
  vendor_id?: string;
}

@Injectable({ providedIn: "root" })
export class DataService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getServices(params: any = {}) {
    return this.http.get<{ data: { services: ServiceItem[] } }>(
      `${this.apiUrl}/services`,
      { params },
    );
  }

  getServiceById(id: string) {
    return this.http.get<{ data: ServiceItem }>(
      `${this.apiUrl}/services/${id}`,
    );
  }

  // Consistent naming to match Dashboard expectations
  getMyBookings() {
    return this.http.get<{ data: any[] }>(`${this.apiUrl}/bookings`);
  }

  getCategories() {
    return this.http.get<{ data: any[] }>(`${this.apiUrl}/categories`);
  }

  createService(data: any) {
    return this.http.post(`${this.apiUrl}/services`, data);
  }

  // Placeholder for extra functionality requested earlier
  getMyServices() {
    return this.http.get<{ data: ServiceItem[] }>(`${this.apiUrl}/services/my`);
  }

  disableService(id: string) {
    return this.http.patch(`${this.apiUrl}/services/${id}/disable`, {});
  }

  enableService(id: string) {
    return this.http.patch(`${this.apiUrl}/services/${id}/enable`, {});
  }

  createBooking(data: any) {
    return this.http.post(`${this.apiUrl}/bookings`, data);
  }

  updateBookingStatus(id: string, status: string) {
    return this.http.patch(`${this.apiUrl}/bookings/${id}/status`, { status });
  }

  cancelBooking(id: string) {
    return this.http.patch(`${this.apiUrl}/bookings/${id}/cancel`, {});
  }

  // Admin Methods
  getAdminDashboard() {
    return this.http.get<{ data: any }>(`${this.apiUrl}/admin/dashboard`);
  }

  getAdminUsers() {
    return this.http.get<{ data: any[] }>(`${this.apiUrl}/admin/users`);
  }

  getAdminVendors() {
    return this.http.get<{ data: any[] }>(`${this.apiUrl}/admin/vendors`);
  }

  approveVendor(id: string) {
    return this.http.patch(`${this.apiUrl}/admin/vendors/${id}/approve`, {});
  }

  suspendVendor(id: string) {
    return this.http.patch(`${this.apiUrl}/admin/vendors/${id}/suspend`, {});
  }

  createCategory(data: { name: string; description?: string }) {
    return this.http.post(`${this.apiUrl}/admin/categories`, data);
  }

  askAI(query: string) {
    return this.http.post<{data: {answer: string, data?: any[]}}>(`${this.apiUrl}/ai/ask`, { query });
  }

  getRecommendations() {
    return this.http.get<{data: ServiceItem[]}>(`${this.apiUrl}/services/recommend`);
  }
}
