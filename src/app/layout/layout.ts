import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <div class="nav-links">
          <a routerLink="/calendar" routerLinkActive="active" class="nav-item">
            Calendario
          </a>
          <a 
            *ngIf="isAdmin()" 
            routerLink="/admin" 
            routerLinkActive="active" 
            class="nav-item"
          >
            Administrador
          </a>
        </div>
        <div class="user-section">
          <div class="dropdown" (click)="toggleDropdown()">
            <div class="user-info">
              <span class="user-email">{{ userEmail() }}</span>
              <span class="chevron" [class.open]="isDropdownOpen()"></span>
            </div>
            <div class="dropdown-menu" *ngIf="isDropdownOpen()">
              <div class="dropdown-header">
                <strong>Mi Cuenta</strong>
                <p>{{ userRole() }}</p>
              </div>
              <hr />
              <button class="logout-btn" (click)="logout()">
                <span class="icon">logout</span> Cerrar Sesin
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
    <main class="content-area">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      font-family: 'Satoshi', sans-serif;
    }
    .navbar {
      background: #ffffff;
      border-bottom: 1px solid #e5e7eb;
      height: 64px;
      display: flex;
      align-items: center;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 1000;
    }
    .nav-container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .nav-links {
      display: flex;
      gap: 2rem;
    }
    .nav-item {
      text-decoration: none;
      color: #6b7280;
      font-weight: 500;
      font-size: 0.95rem;
      transition: color 0.2s;
    }
    .nav-item:hover, .nav-item.active {
      color: #111827;
    }
    .nav-item.active {
      font-weight: 700;
      border-bottom: 2px solid #111827;
      padding-bottom: 1.3rem;
    }
    /* Estilos del Usuario y Dropdown */
    .user-section {
      position: relative;
    }
    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      background: #f9fafb;
      transition: background 0.2s;
    }
    .user-info:hover {
      background: #f3f4f6;
    }
    .user-email {
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
    }
    .chevron {
      font-size: 0.7rem;
      transition: transform 0.2s;
    }
    .chevron.open {
      transform: rotate(180deg);
    }
    /* Men Flotante */
    .dropdown-menu {
      position: absolute;
      right: 0;
      top: 110%;
      width: 200px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      padding: 0.5rem;
      animation: fadeIn 0.2s ease-out;
    }
    .dropdown-header {
      padding: 0.75rem;
      font-size: 0.85rem;
    }
    .dropdown-header p {
      margin: 0;
      color: #9ca3af;
      font-size: 0.75rem;
    }
    hr {
      border: 0;
      border-top: 1px solid #f3f4f6;
      margin: 0.5rem 0;
    }
    .logout-btn {
      width: 100%;
      text-align: left;
      padding: 0.75rem;
      background: none;
      border: none;
      color: #ef4444;
      font-weight: 600;
      cursor: pointer;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .logout-btn:hover {
      background: #fef2f2;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .content-area {
      min-height: calc(100vh - 64px);
    }
  `]
})
export class Layout {
  private auth = inject(AuthService);
  // Signal para controlar el estado del desplegable
  isDropdownOpen = signal(false);
  // Computeds basados en el signal user() de tu AuthService
  userEmail = computed(() => this.auth.user()?.email ?? '');
  userRole = computed(() => this.auth.user()?.role ?? '');
  isAdmin = computed(() => this.auth.user()?.role === 'ADMIN');
  toggleDropdown() {
    this.isDropdownOpen.update(v => !v);
  }
  logout() {
    this.auth.logout();
  }
}
