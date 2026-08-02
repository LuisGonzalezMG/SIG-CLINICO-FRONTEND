import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { PlantillaReporteService } from '../../core/services/plantilla-reporte.service';
import { RolService } from '../../core/services/rol.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { RolResponse } from '../../core/models/rol.model';
import {
  FORMATOS_SALIDA,
  FormatoSalida,
  PlantillaReporteResponse,
} from '../../core/models/plantilla-reporte.model';

interface PlantillaForm {
  id_rol_objetivo: number | null;
  nombre_plantilla: string;
  descripcion: string;
  estructura_json: string;
  formato_salida: FormatoSalida;
  activo: boolean;
}

const FORM_VACIO: PlantillaForm = {
  id_rol_objetivo: null,
  nombre_plantilla: '',
  descripcion: '',
  estructura_json: '',
  formato_salida: 'PDF',
  activo: true,
};

@Component({
  selector: 'app-plantillas-reporte',
  imports: [AppShell, FormsModule],
  templateUrl: './plantillas-reporte.html',
  styleUrl: './plantillas-reporte.scss',
})
export class PlantillasReporte implements OnInit {
  readonly formatosSalida = FORMATOS_SALIDA;

  readonly plantillas = signal<PlantillaReporteResponse[]>([]);
  readonly roles = signal<RolResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: PlantillaForm = { ...FORM_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly plantillaService: PlantillaReporteService,
    private readonly rolService: RolService,
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.rolService.listar().subscribe({ next: (roles) => this.roles.set(roles) });
  }

  cargar(): void {
    this.loading.set(true);
    this.plantillaService.listar().subscribe({
      next: (plantillas) => {
        this.plantillas.set(plantillas);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las plantillas.'));
        this.loading.set(false);
      },
    });
  }

  nombreRol(id: number): string {
    return this.roles().find((r) => r.id_rol === id)?.nombre_rol ?? `#${id}`;
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(plantilla: PlantillaReporteResponse): void {
    this.editingId.set(plantilla.id_plantilla);
    this.form = {
      id_rol_objetivo: plantilla.id_rol_objetivo,
      nombre_plantilla: plantilla.nombre_plantilla,
      descripcion: plantilla.descripcion,
      estructura_json: plantilla.estructura_json,
      formato_salida: plantilla.formato_salida,
      activo: plantilla.activo,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_plantilla.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 150) {
      this.formError.set('El nombre debe tener entre 2 y 150 caracteres.');
      return;
    }
    if (this.form.descripcion.length > 300) {
      this.formError.set('La descripción no puede superar los 300 caracteres.');
      return;
    }
    if (this.form.id_rol_objetivo === null) {
      this.formError.set('Elegí un rol objetivo.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = {
      id_rol_objetivo: this.form.id_rol_objetivo,
      nombre_plantilla: nombre,
      descripcion: this.form.descripcion.trim(),
      estructura_json: this.form.estructura_json.trim() || undefined,
      formato_salida: this.form.formato_salida,
      activo: this.form.activo,
    };

    const request$ =
      editingId === null
        ? this.plantillaService.crear(payload)
        : this.plantillaService.actualizar(editingId, payload);

    request$.subscribe({
      next: (plantilla) => {
        this.plantillas.update((lista) =>
          editingId === null
            ? [...lista, plantilla]
            : lista.map((p) => (p.id_plantilla === plantilla.id_plantilla ? plantilla : p)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar la plantilla.'));
      },
    });
  }

  eliminar(plantilla: PlantillaReporteResponse): void {
    if (!confirm(`¿Eliminar la plantilla "${plantilla.nombre_plantilla}"?`)) {
      return;
    }

    this.plantillaService.eliminar(plantilla.id_plantilla).subscribe({
      next: () =>
        this.plantillas.update((lista) => lista.filter((p) => p.id_plantilla !== plantilla.id_plantilla)),
      error: (err: HttpErrorResponse) => {
        if (err.status === 409) {
          this.error.set('No se puede eliminar: esta plantilla ya tiene reportes generados.');
          return;
        }
        this.error.set(this.mensajeError(err, 'No se pudo eliminar la plantilla.'));
      },
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
