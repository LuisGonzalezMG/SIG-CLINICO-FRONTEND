import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { RolService } from '../../core/services/rol.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { RolResponse } from '../../core/models/rol.model';

interface RolForm {
  nombre_rol: string;
  descripcion: string;
}

const FORM_VACIO: RolForm = { nombre_rol: '', descripcion: '' };

@Component({
  selector: 'app-roles',
  imports: [AppShell, FormsModule],
  templateUrl: './roles.html',
  styleUrl: './roles.scss',
})
export class Roles implements OnInit {
  readonly roles = signal<RolResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: RolForm = { ...FORM_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly rolService: RolService,
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.rolService.listar().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar los roles.'));
        this.loading.set(false);
      },
    });
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(rol: RolResponse): void {
    this.editingId.set(rol.id_rol);
    this.form = { nombre_rol: rol.nombre_rol, descripcion: rol.descripcion };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_rol.trim();
    const descripcion = this.form.descripcion.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 50) {
      this.formError.set('El nombre debe tener entre 2 y 50 caracteres.');
      return;
    }
    if (descripcion.length > 255) {
      this.formError.set('La descripción no puede superar los 255 caracteres.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = { nombre_rol: nombre, descripcion };

    const request$ =
      editingId === null
        ? this.rolService.crear(payload)
        : this.rolService.actualizar(editingId, payload);

    request$.subscribe({
      next: (rol) => {
        this.roles.update((lista) =>
          editingId === null
            ? [...lista, rol]
            : lista.map((r) => (r.id_rol === rol.id_rol ? rol : r)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar el rol.'));
      },
    });
  }

  eliminar(rol: RolResponse): void {
    if (!confirm(`¿Eliminar el rol "${rol.nombre_rol}"?`)) {
      return;
    }

    this.rolService.eliminar(rol.id_rol).subscribe({
      next: () => this.roles.update((lista) => lista.filter((r) => r.id_rol !== rol.id_rol)),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo eliminar el rol.')),
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
