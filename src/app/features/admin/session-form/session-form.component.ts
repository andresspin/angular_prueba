import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Session } from '../../../core/models/session.model';

@Component({
  selector: 'app-session-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-overlay" (click)="onClose.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <header>
          <h3>{{ sessionToEdit ? 'Editar Sesión' : 'Nueva Sesión' }}</h3>
          <p>Completa la información de la sesión</p>
        </header>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-body">
            <div class="input-group">
              <label>Título de la sesión</label>
              <input formControlName="title" placeholder="Ej: Workshop Angular">
            </div>

            <div class="input-group">
              <label>Descripción</label>
              <textarea formControlName="description" rows="3" placeholder="¿De qué trata la sesión?"></textarea>
            </div>

            <div class="grid-row">
              <div class="input-group">
                <label>Categoría</label>
                <input formControlName="category" list="cats" placeholder="Seleccionar...">
                <datalist id="cats">
                  <option value="Formación"><option value="Reunión"><option value="Demo">
                </datalist>
              </div>
              <div class="input-group">
                <label>Ciudad</label>
                <input formControlName="city" placeholder="Ej: Madrid">
              </div>
            </div>

            <div class="grid-row">
              <div class="input-group">
                <label>Fecha y Hora</label>
                <input type="datetime-local" formControlName="date">
              </div>
              <div class="input-group">
                <label>Estado</label>
                <select formControlName="status">
                  <option value="DRAFT">Borrador</option>
                  <option value="BLOCKED">Bloqueado</option>
                  <option value="HIDDEN">Oculto</option>
                </select>
              </div>
            </div>
          </div>

          <footer class="btns">
            <button type="button" class="btn-cancel" (click)="onClose.emit()">Cancelar</button>
            <button type="submit" class="btn-save" [disabled]="form.invalid">
              {{ sessionToEdit ? 'Actualizar' : 'Guardar Sesión' }}
            </button>
          </footer>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(17, 24, 39, 0.4); 
                       backdrop-filter: blur(8px); display: flex; justify-content: center; align-items: center; z-index: 2000; }
    .modal-content { background: white; padding: 2rem; border-radius: 24px; width: 100%; max-width: 500px; 
                       box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); font-family: 'Satoshi', sans-serif; }
    header { margin-bottom: 1.5rem; }
    header h3 { margin: 0; font-size: 1.5rem; font-weight: 900; color: #111827; }
    header p { margin: 4px 0 0; color: #6b7280; font-size: 0.9rem; }
    .form-body { display: flex; flex-direction: column; gap: 1rem; }
    .grid-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .input-group { display: flex; flex-direction: column; gap: 4px; }
    label { font-size: 0.75rem; font-weight: 700; color: #374151; text-transform: uppercase; letter-spacing: 0.025em; }
    input, textarea, select { padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 12px; font-family: inherit; font-size: 0.95rem; background: #f9fafb; transition: all 0.2s; }
    input:focus, textarea:focus, select:focus { outline: 2px solid #111827; background: white; border-color: transparent; }
    .btns { display: flex; gap: 1rem; margin-top: 2rem; }
    .btns button { flex: 1; padding: 0.8rem; border-radius: 12px; font-weight: 700; cursor: pointer; font-family: inherit; }
    .btn-save { background: #111827; color: white; border: none; }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-cancel { background: white; border: 1px solid #e5e7eb; color: #6b7280; }
  `]
})
export class SessionFormComponent implements OnInit {
  // 🔹 AQUÍ ESTABA EL ERROR: Faltaba esta línea
  @Input() sessionToEdit: Session | null = null;
  
  @Output() onClose = new EventEmitter<void>();
  @Output() onSave = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  form = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    category: ['', Validators.required],
    city: ['', Validators.required],
    date: ['', Validators.required],
    status: ['DRAFT', Validators.required],
    image: ['']
  });

  ngOnInit() {
    // Si hay una sesión para editar, cargamos sus valores en el formulario
    if (this.sessionToEdit) {
      this.form.patchValue(this.sessionToEdit as any);
    }
  }

  submit() {
    if (this.form.valid) {
      this.onSave.emit(this.form.value);
    }
  }
}