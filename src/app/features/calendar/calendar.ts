import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionService } from '../../core/services/session.service';
import { Session } from '../../core/models/session.model';
import { SessionFormComponent } from '../admin/session-form/session-form.component';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  sessions: Session[];
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, SessionFormComponent],
  template: `
    <div class="calendar-wrapper">
      <div class="calendar-header">
        <div class="month-nav">
          <button class="nav-btn" (click)="prevMonth()">◀</button>
          <strong class="month-label">{{ monthLabel() }}</strong>
          <button class="nav-btn" (click)="nextMonth()">▶</button>
        </div>

        <button class="create-btn" (click)="openCreateModal()">
          + Crear sesión
        </button>
      </div>

      <div class="filters-container">
        <div class="filter-box">
          <label>Categoría</label>
          <select (change)="onCategoryChange($event)">
            <option value="">Todas</option>
            <option value="Formación">Formación</option>
            <option value="Reunión">Reunión</option>
            <option value="Demo">Demo</option>
          </select>
        </div>

        <div class="filter-box">
          <label>Estado</label>
          <select (change)="onStatusChange($event)">
            <option value="">Todos</option>
            <option value="DRAFT">Borrador</option>
            <option value="BLOCKED">Bloqueado</option>
            <option value="HIDDEN">Oculto</option>
          </select>
        </div>
      </div>

      <div class="weekdays-grid">
        <div *ngFor="let d of weekDays">{{ d }}</div>
      </div>

      <div class="calendar-grid">
        <div
          *ngFor="let day of calendarDays()"
          class="day-cell"
          [class.outside]="!day.isCurrentMonth"
        >
          <div class="day-number">{{ day.date.getDate() }}</div>
          
          <div class="events-container">
            <div
              class="session-event"
              *ngFor="let session of day.sessions"
              [title]="session.description"
            >
              <div class="event-top">
                <span class="event-time">{{ session.date | date:'HH:mm' }}</span>
                <span class="event-title">{{ session.title }}</span>
              </div>
              <div class="event-desc">{{ session.description }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <app-session-form
      *ngIf="showModal()"
      (onClose)="closeModal()"
      (onSave)="handleSave($event)"
    ></app-session-form>
  `,
  styles: [`
    :host { --primary: #111827; --border: #e5e7eb; font-family: 'Satoshi', sans-serif; }
    .calendar-wrapper { padding: 2rem; background: #fff; border-radius: 16px; margin: 1rem; }
    
    .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .month-label { font-size: 1.5rem; font-weight: 800; text-transform: capitalize; min-width: 200px; text-align: center; }
    .nav-btn { background: #f3f4f6; border: none; width: 36px; height: 36px; border-radius: 50%; cursor: pointer; font-size: 0.8rem; }
    
    .create-btn { background: var(--primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; }
    
    .filters-container { display: flex; gap: 1.5rem; margin-bottom: 1.5rem; background: #f9fafb; padding: 1rem; border-radius: 12px; }
    .filter-box { display: flex; flex-direction: column; gap: 4px; }
    .filter-box label { font-size: 0.7rem; font-weight: 800; color: #6b7280; text-transform: uppercase; }
    .filter-box select { padding: 8px; border: 1px solid var(--border); border-radius: 8px; font-family: inherit; }

    .weekdays-grid { display: grid; grid-template-columns: repeat(7, 1fr); margin-bottom: 5px; }
    .weekdays-grid div { text-align: center; font-weight: 800; font-size: 0.75rem; color: #9ca3af; padding: 10px 0; }

    .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .day-cell { background: white; min-height: 110px; padding: 8px; display: flex; flex-direction: column; }
    .day-cell.outside { background: #f9fafb; color: #d1d5db; }
    .day-number { font-weight: 700; font-size: 0.9rem; margin-bottom: 6px; }
    
    .events-container { display: flex; flex-direction: column; gap: 4px; }
    
    /* 🔹 Estilo mejorado de la tarjeta del evento en el calendario */
    .session-event { 
      background: #eff6ff; 
      color: #1e40af; 
      padding: 5px 8px; 
      border-radius: 6px; 
      border-left: 4px solid #3b82f6;
      cursor: pointer;
      transition: transform 0.1s ease;
    }
    .session-event:hover { transform: translateY(-1px); background: #dbeafe; }

    .event-top { display: flex; gap: 5px; align-items: baseline; }
    .event-time { font-size: 0.65rem; font-weight: 900; color: #3b82f6; }
    .event-title { font-size: 0.75rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .event-desc { font-size: 0.65rem; color: #60a5fa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
  `]
})
export class Calendar {
  // ... (Misma lógica exacta que tenías, no se cambia nada)
  private sessionService = inject(SessionService);
  currentMonth = signal(new Date());
  selectedCategory = signal<string>('');
  selectedStatus = signal<string>('');
  showModal = signal(false);
  weekDays = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

  monthLabel = computed(() => {
    const d = this.currentMonth();
    return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  });

  filteredSessions = computed(() => {
    return this.sessionService.sessions().filter(s => {
      const catOk = !this.selectedCategory() || s.category === this.selectedCategory();
      const statOk = !this.selectedStatus() || s.status === this.selectedStatus();
      return catOk && statOk;
    });
  });

  calendarDays = computed<CalendarDay[]>(() => {
    const date = this.currentMonth();
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = new Date(firstDay);
    startDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));

    const days: CalendarDay[] = [];
    const sessions = this.filteredSessions();

    for (let i = 0; i < 42; i++) {
      const dayDate = new Date(startDay);
      dayDate.setDate(startDay.getDate() + i);
      const daySessions = sessions.filter(s => new Date(s.date).toDateString() === dayDate.toDateString());
      days.push({ date: dayDate, isCurrentMonth: dayDate.getMonth() === month, sessions: daySessions });
    }
    return days;
  });

  openCreateModal() { this.showModal.set(true); }
  closeModal() { this.showModal.set(false); }
  handleSave(data: any) {
    this.sessionService.add({ ...data, id: Date.now() });
    this.closeModal();
  }

  prevMonth() {
    const d = this.currentMonth();
    this.currentMonth.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  nextMonth() {
    const d = this.currentMonth();
    this.currentMonth.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }
  onCategoryChange(e: Event) { this.selectedCategory.set((e.target as HTMLSelectElement).value); }
  onStatusChange(e: Event) { this.selectedStatus.set((e.target as HTMLSelectElement).value); }
}