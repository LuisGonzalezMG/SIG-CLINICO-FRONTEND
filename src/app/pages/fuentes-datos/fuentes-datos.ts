import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { FuenteDatosService } from '../../core/services/fuente-datos.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { FuenteDatosResponse } from '../../core/models/fuente-datos.model';

interface FuenteForm {
  nombre_fuente: string;
  tipo_fuente: string;
  descripcion: string;
  activo: boolean;
}

const FORM_VACIO: FuenteForm = {
  nombre_fuente: '',
  tipo_fuente: '',
  descripcion: '',
  activo: true,
};

@Component({
  selector: 'app-fuentes-datos',
  imports: [AppShell, FormsModule],
  templateUrl: './fuentes-datos.html',
  styleUrl: './fuentes-datos.scss',
})
export class FuentesDatos implements OnInit {
  readonly fuentes = signal<FuenteDatosResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: FuenteForm = { ...FORM_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly fuenteService: FuenteDatosService,
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.fuenteService.listar().subscribe({
      next: (fuentes) => {
        this.fuentes.set(fuentes);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las fuentes de datos.'));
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

  abrirEditar(fuente: FuenteDatosResponse): void {
    this.editingId.set(fuente.id_fuente);
    this.form = {
      nombre_fuente: fuente.nombre_fuente,
      tipo_fuente: fuente.tipo_fuente,
      descripcion: fuente.descripcion,
      activo: fuente.activo,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_fuente.trim();
    const tipo = this.form.tipo_fuente.trim();
    const descripcion = this.form.descripcion.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 100) {
      this.formError.set('El nombre debe tener entre 2 y 100 caracteres.');
      return;
    }
    if (tipo.length > 50) {
      this.formError.set('El tipo de fuente no puede superar los 50 caracteres.');
      return;
    }
    if (descripcion.length > 255) {
      this.formError.set('La descripción no puede superar los 255 caracteres.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = {
      nombre_fuente: nombre,
      tipo_fuente: tipo,
      descripcion,
      activo: this.form.activo,
    };

    const request$ =
      editingId === null
        ? this.fuenteService.crear(payload)
        : this.fuenteService.actualizar(editingId, payload);

    request$.subscribe({
      next: (fuente) => {
        this.fuentes.update((lista) =>
          editingId === null
            ? [...lista, fuente]
            : lista.map((f) => (f.id_fuente === fuente.id_fuente ? fuente : f)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar la fuente de datos.'));
      },
    });
  }

  eliminar(fuente: FuenteDatosResponse): void {
    if (!confirm(`¿Eliminar la fuente "${fuente.nombre_fuente}"?`)) {
      return;
    }

    this.fuenteService.eliminar(fuente.id_fuente).subscribe({
      next: () => this.fuentes.update((lista) => lista.filter((f) => f.id_fuente !== fuente.id_fuente)),
      error: (err: HttpErrorResponse) =>
        this.error.set(this.mensajeError(err, 'No se pudo eliminar la fuente de datos.')),
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
