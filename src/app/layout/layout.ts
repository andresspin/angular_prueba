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
        <div class="nav-brand" routerLink="/calendar">SDI<span>Sessions</span></div>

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
            Admin
          </a>
        </div>

        <div class="user-section">
          <div class="dropdown" (click)="toggleDropdown()">
            <div class="user-info">
              <span class="user-email">{{ userEmail() }}</span>
              <span class="chevron" [class.open]="isDropdownOpen()">▼</span>
            </div>
            
            <div class="dropdown-menu" *ngIf="isDropdownOpen()">
              <div class="dropdown-header">
                <strong>Mi Cuenta</strong>
                <p>{{ userRole() }}</p>
              </div>
              <hr />
              <button class="logout-btn" (click)="logout()">
                <span class="icon">logout</span> Cerrar Sesión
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
      min-height: 64px;
      display: flex;
      align-items: center;
      padding: 0 1rem;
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
      gap: 1rem;
    }

    .nav-brand {
      font-weight: 900;
      font-size: 1.2rem;
      color: #111827;
      cursor: pointer;
      display: none; /* Se muestra solo en desktop para no saturar móvil */
    }
    .nav-brand span { color: #6366f1; }

    .nav-links {
      display: flex;
      gap: 1.5rem;
    }

    .nav-item {
      text-decoration: none;
      color: #6b7280;
      font-weight: 600;
      font-size: 0.9rem;
      transition: all 0.2s;
      position: relative;
      padding: 0.5rem 0;
    }

    .nav-item:hover, .nav-item.active {
      color: #111827;
    }

    .nav-item.active::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 100%;
      height: 2px;
      background: #111827;
    }

    .user-section { position: relative; }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      padding: 0.5rem 0.8rem;
      border-radius: 10px;
      background: #f9fafb;
      border: 1px solid #f3f4f6;
    }

    .user-email {
      font-size: 0.85rem;
      font-weight: 700;
      color: #374151;
      max-width: 150px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chevron { font-size: 0.6rem; transition: transform 0.2s; color: #9ca3af; }
    .chevron.open { transform: rotate(180deg); }

    .dropdown-menu {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      width: 200px;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      padding: 0.5rem;
      animation: fadeIn 0.2s ease-out;
    }

    .dropdown-header { padding: 0.8rem; }
    .dropdown-header strong { display: block; font-size: 0.9rem; color: #111827; }
    .dropdown-header p { margin: 0; color: #9ca3af; font-size: 0.75rem; text-transform: uppercase; font-weight: 700; }

    hr { border: 0; border-top: 1px solid #f3f4f6; margin: 0.5rem 0; }

    .logout-btn {
      width: 100%;
      text-align: left;
      padding: 0.8rem;
      background: none;
      border: none;
      color: #ef4444;
      font-weight: 700;
      cursor: pointer;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-family: inherit;
    }
    .logout-btn:hover { background: #fef2f2; }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .content-area {
      min-height: calc(100vh - 64px);
      background: #f4f7f9;
    }

    /* 📱 RESPONSIVE MEDIA QUERIES */
    @media (max-width: 640px) {
      .navbar { padding: 0 0.8rem; }
      .nav-links { gap: 0.8rem; }
      .user-email { display: none; } /* Ocultamos email en móvil para dejar espacio */
      .user-info { padding: 0.5rem; }
      .user-info::before { content: '👤'; font-size: 1rem; } /* Icono sustituto */
      .nav-brand { display: none; }
    }

    @media (min-width: 1024px) {
      .nav-brand { display: block; }
    }
  `]
})
export class Layout {
  private auth = inject(AuthService);
  isDropdownOpen = signal(false);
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