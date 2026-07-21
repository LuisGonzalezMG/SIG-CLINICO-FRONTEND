import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { AreaService } from '../../core/services/area.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { AreaResponse } from '../../core/models/area.model';
import { UsuarioResponse } from '../../core/models/usuario.model';

interface AreaForm {
  id_responsable: number | null;
  nombre_area: string;
  descripcion: string;
  activo: boolean;
}

const FORM_VACIO: AreaForm = {
  id_responsable: null,
  nombre_area: '',
  descripcion: '',
  activo: true,
};

@Component({
  selector: 'app-areas',
  imports: [AppShell, FormsModule],
  templateUrl: './areas.html',
  styleUrl: './areas.scss',
})
export class Areas implements OnInit {
  readonly areas = signal<AreaResponse[]>([]);
  readonly usuarios = signal<UsuarioResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: AreaForm = { ...FORM_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly areaService: AreaService,
    private readonly usuarioService: UsuarioService,
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.usuarioService.listar().subscribe({ next: (usuarios) => this.usuarios.set(usuarios) });
  }

  cargar(): void {
    this.loading.set(true);
    this.areaService.listar().subscribe({
      next: (areas) => {
        this.areas.set(areas);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las áreas.'));
        this.loading.set(false);
      },
    });
  }

  nombreResponsable(idResponsable: number): string {
    const usuario = this.usuarios().find((u) => u.id_usuario === idResponsable);
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : `#${idResponsable}`;
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(area: AreaResponse): void {
    this.editingId.set(area.id_area);
    this.form = {
      id_responsable: area.id_responsable,
      nombre_area: area.nombre_area,
      descripcion: area.descripcion,
      activo: area.activo,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_area.trim();
    const descripcion = this.form.descripcion.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 100) {
      this.formError.set('El nombre debe tener entre 2 y 100 caracteres.');
      return;
    }
    if (descripcion.length > 255) {
      this.formError.set('La descripción no puede superar los 255 caracteres.');
      return;
    }
    if (this.form.id_responsable === null) {
      this.formError.set('Elegí un responsable.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = {
      id_responsable: this.form.id_responsable,
      nombre_area: nombre,
      descripcion,
      activo: this.form.activo,
    };

    const request$ =
      editingId === null
        ? this.areaService.crear(payload)
        : this.areaService.actualizar(editingId, payload);

    request$.subscribe({
      next: (area) => {
        this.areas.update((lista) =>
          editingId === null
            ? [...lista, area]
            : lista.map((a) => (a.id_area === area.id_area ? area : a)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar el área.'));
      },
    });
  }

  eliminar(area: AreaResponse): void {
    if (!confirm(`¿Eliminar el área "${area.nombre_area}"?`)) {
      return;
    }

    this.areaService.eliminar(area.id_area).subscribe({
      next: () => this.areas.update((lista) => lista.filter((a) => a.id_area !== area.id_area)),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo eliminar el área.')),
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
