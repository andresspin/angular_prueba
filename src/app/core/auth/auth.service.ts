import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

export type Role = 'ADMIN' | 'USER';

export interface User {
  email: string;
  role: Role;
  token: string;
  city: string;
  
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // estado de usuario
  user = signal<User | null>(null);

  constructor() {
    // SOLO cargar sesión si estamos en navegador
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('session');
      if (stored) {
        this.user.set(JSON.parse(stored));
      }
    }
  }

  login(email: string, password: string): boolean {
    if (!email || !password) {
      return false;
    }

    const role: Role = email.endsWith('@sdi.es') ? 'ADMIN' : 'USER';

    const user: User = {
      email,
      role,
      token: 'fake-token',
      city: 'Bogota'
      
    };

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('session', JSON.stringify(user));
    }

    this.user.set(user);
    return true;
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('session');
    }

    this.user.set(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.user() !== null;
  }

  hasRole(role: Role): boolean {
    return this.user()?.role === role;
  }
}
