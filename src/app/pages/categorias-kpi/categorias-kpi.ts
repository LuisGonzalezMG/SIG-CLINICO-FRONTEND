import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { CategoriaKpiService } from '../../core/services/categoria-kpi.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { CategoriaKPIResponse } from '../../core/models/categoria-kpi.model';

interface CategoriaForm {
  nombre_categoria: string;
  descripcion: string;
}

const FORM_VACIO: CategoriaForm = { nombre_categoria: '', descripcion: '' };

@Component({
  selector: 'app-categorias-kpi',
  imports: [AppShell, FormsModule],
  templateUrl: './categorias-kpi.html',
  styleUrl: './categorias-kpi.scss',
})
export class CategoriasKpi implements OnInit {
  readonly categorias = signal<CategoriaKPIResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: CategoriaForm = { ...FORM_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly categoriaService: CategoriaKpiService,
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.categoriaService.listar().subscribe({
      next: (categorias) => {
        this.categorias.set(categorias);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las categorías.'));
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

  abrirEditar(categoria: CategoriaKPIResponse): void {
    this.editingId.set(categoria.id_categoria);
    this.form = {
      nombre_categoria: categoria.nombre_categoria,
      descripcion: categoria.descripcion,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_categoria.trim();
    const descripcion = this.form.descripcion.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 80) {
      this.formError.set('El nombre debe tener entre 2 y 80 caracteres.');
      return;
    }
    if (descripcion.length > 200) {
      this.formError.set('La descripción no puede superar los 200 caracteres.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = { nombre_categoria: nombre, descripcion };

    const request$ =
      editingId === null
        ? this.categoriaService.crear(payload)
        : this.categoriaService.actualizar(editingId, payload);

    request$.subscribe({
      next: (categoria) => {
        this.categorias.update((lista) =>
          editingId === null
            ? [...lista, categoria]
            : lista.map((c) => (c.id_categoria === categoria.id_categoria ? categoria : c)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar la categoría.'));
      },
    });
  }

  eliminar(categoria: CategoriaKPIResponse): void {
    if (!confirm(`¿Eliminar la categoría "${categoria.nombre_categoria}"?`)) {
      return;
    }

    this.categoriaService.eliminar(categoria.id_categoria).subscribe({
      next: () =>
        this.categorias.update((lista) =>
          lista.filter((c) => c.id_categoria !== categoria.id_categoria),
        ),
      error: (err: HttpErrorResponse) =>
        this.error.set(this.mensajeError(err, 'No se pudo eliminar la categoría.')),
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
