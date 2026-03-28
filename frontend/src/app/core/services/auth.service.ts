import { Injectable, signal, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
  status: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  public userSignal = signal<User | null>(this.getStoredUser());
  
  // Added this helper to fix the Navbar errors
  public isLoggedIn = computed(() => !!this.userSignal());

  private getStoredUser(): User | null {
    const u = localStorage.getItem('user');
    try {
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }

  register(user: any) {
    return this.http.post(`${environment.apiUrl}/auth/register`, user);
  }

  registerVendor(user: any) {
    return this.http.post(`${environment.apiUrl}/auth/register-vendor`, user);
  }

  login(creds: any) {
    return this.http.post<{data: {token: string, user: User}}>(`${environment.apiUrl}/auth/login`, creds).pipe(
      tap((res: { data: { token: string; user: User } }) => {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        this.userSignal.set(res.data.user);
        
        // Role-based redirection
        if (res.data.user.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      })
    );
  }

  logout() {
    localStorage.clear();
    this.userSignal.set(null);
    this.router.navigate(['/auth/login']);
  }
}
