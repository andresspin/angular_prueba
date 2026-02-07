import { Injectable, signal } from '@angular/core';
import { Session } from '../models/session.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private _sessions = signal<Session[]>([
    { id: 1, title: 'Formación Angular', description: 'Básico', category: 'Formación', city: 'Madrid', date: '2026-02-10T10:00', status: 'DRAFT' },
    { id: 2, title: 'Demo App', description: 'Ventas', category: 'Demo', city: 'Bogotá', date: '2026-02-15T15:00', status: 'BLOCKED' }
  ]);

  sessions = this._sessions.asReadonly();

  add(session: Session) {
    this._sessions.update(list => [...list, { ...session, id: Date.now() }]);
  }

  update(id: number, data: Partial<Session>) {
    this._sessions.update(list => list.map(s => s.id === id ? { ...s, ...data } : s));
  }

  remove(id: number) {
    this._sessions.update(list => list.filter(s => s.id !== id));
  }
}