import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';
import { AuthService } from '../../core/auth/auth.service';
import { Session } from '../../core/models/session.model';
import { SessionFormComponent } from './session-form/session-form.component';

@Component({
  selector: 'app-admin-sessions',
  standalone: true,
  imports: [CommonModule, SessionFormComponent],
  template: `
    <div class="admin-container">
      <header class="admin-header">
        <div class="title-group">
          <h1>Administración</h1>
          <p>Gestiona los eventos de la plataforma</p>
        </div>
        <button class="btn-create" (click)="openCreateModal()">
          <span>+</span> <span class="btn-text">Nueva Sesión</span>
        </button>
      </header>

      <div class="table-card">
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Ciudad</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th class="actions-column">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let session of sessions()">
                <td>
                  <span class="session-title">{{ session.title }}</span>
                </td>
                <td>
                  <span class="city-badge">{{ session.city }}</span>
                </td>
                <td>{{ session.category }}</td>
                <td>
                  <div class="status-wrapper">
                    <span class="status-dot" [attr.data-status]="session.status"></span>
                    {{ session.status }}
                  </div>
                </td>
                <td class="actions-cell">
                  <button class="btn-edit" (click)="openEditModal(session)">Editar</button>
                  <button class="btn-delete" (click)="remove(session)">Eliminar</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="sessions().length === 0" class="empty-state">
          No hay sesiones registradas actualmente.
        </div>
      </div>
    </div>

    <app-session-form
      *ngIf="showModal"
      [sessionToEdit]="selectedSession"
      (onSave)="saveSession($event)"
      (onClose)="closeModal()"
    ></app-session-form>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background-color: #f4f7f9;
      font-family: 'Satoshi', sans-serif;
      padding: 2rem 1rem; /* Reducido padding lateral para móvil */
    }

    .admin-container {
      max-width: 1100px;
      margin: 0 auto;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      gap: 1rem;
    }

    h1 { font-size: 1.8rem; font-weight: 900; color: #111827; margin: 0; letter-spacing: -0.02em; }
    p { color: #64748b; margin: 4px 0 0; font-size: 0.9rem; }

    .btn-create {
      background: #111827;
      color: white;
      border: none;
      padding: 12px 20px;
      border-radius: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      
      span { font-size: 1.2rem; }
      &:hover { background: #1f2937; transform: translateY(-1px); }
    }

    /* 🔹 Estilo de la Tabla y Scroll */
    .table-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.04);
      border: 1px solid #e2e8f0;
      overflow: hidden;
    }

    .table-responsive {
      width: 100%;
      overflow-x: auto; /* Permite scroll lateral */
      -webkit-overflow-scrolling: touch;
    }

    .admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      min-width: 700px; /* Asegura que la tabla no se colapse demasiado */

      th {
        background: #f8fafc;
        padding: 16px;
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        color: #94a3b8;
        letter-spacing: 0.05em;
        border-bottom: 1px solid #e2e8f0;
      }

      td {
        padding: 16px;
        border-bottom: 1px solid #f1f5f9;
        color: #334155;
        font-size: 0.9rem;
      }

      tr:hover td { background: #fbfcfe; }
    }

    .session-title { font-weight: 700; color: #111827; }
    
    .city-badge {
      background: #f1f5f9;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 700;
      color: #475569;
    }

    .status-wrapper { display: flex; align-items: center; gap: 6px; }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #cbd5e1;
    }
    .status-dot[data-status="DRAFT"] { background: #f59e0b; }
    .status-dot[data-status="BLOCKED"] { background: #ef4444; }

    .actions-cell { display: flex; gap: 8px; }

    .btn-edit, .btn-delete {
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid #e2e8f0;
      background: white;
      transition: all 0.2s;
    }

    .btn-edit { color: #111827; }
    .btn-edit:hover { background: #f1f5f9; border-color: #cbd5e1; }
    
    .btn-delete { 
      color: #ef4444; 
      border-color: #fee2e2;
    }
    .btn-delete:hover { background: #fef2f2; border-color: #fecaca; }

    .empty-state { padding: 60px; text-align: center; color: #94a3b8; font-weight: 500; }

    /* 📱 AJUSTES MÓVILES */
    @media (max-width: 768px) {
      :host { padding: 1rem 0.5rem; }
      
      .admin-header {
        flex-direction: column;
        align-items: flex-start;
        margin-bottom: 1.5rem;
      }

      .btn-create {
        width: 100%;
        justify-content: center;
      }

      h1 { font-size: 1.5rem; }
    }
  `]
})
export class AdminSessions {
  // Lógica se mantiene igual...
  private sessionService = inject(SessionService);
  private auth = inject(AuthService);
  sessions = this.sessionService.sessions;
  showModal = false;
  selectedSession: Session | null = null;

  openCreateModal() { this.selectedSession = null; this.showModal = true; }
  openEditModal(session: Session) { this.selectedSession = session; this.showModal = true; }
  closeModal() { this.showModal = false; this.selectedSession = null; }

  saveSession(formData: any) {
    if (this.selectedSession) {
      this.sessionService.update(this.selectedSession.id, formData);
    } else {
      this.sessionService.add({ ...formData, id: Date.now() });
    }
    this.closeModal();
  }

  remove(session: Session) {
    const adminCity = this.auth.user()?.city;
    if (adminCity === session.city) {
      if (confirm('¿Estás seguro de eliminar esta sesión?')) {
        this.sessionService.remove(session.id);
      }
    } else {
      alert(`No tienes permisos para eliminar sesiones de ${session.city}. Solo puedes gestionar ${adminCity}.`);
    }
  }
}