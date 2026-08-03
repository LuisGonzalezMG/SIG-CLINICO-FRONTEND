import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { KpiService } from '../../core/services/kpi.service';
import { AreaService } from '../../core/services/area.service';
import { CategoriaKpiService } from '../../core/services/categoria-kpi.service';
import { FuenteDatosService } from '../../core/services/fuente-datos.service';
import { RolService } from '../../core/services/rol.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { AreaResponse } from '../../core/models/area.model';
import { CategoriaKPIResponse } from '../../core/models/categoria-kpi.model';
import { FuenteDatosResponse } from '../../core/models/fuente-datos.model';
import { RolResponse } from '../../core/models/rol.model';
import { FRECUENCIAS_CALCULO, FrecuenciaCalculo, KPIResponse } from '../../core/models/kpi.model';

interface KpiForm {
  id_area: number | null;
  id_categoria: number | null;
  id_fuente: number | null;
  nombre_kpi: string;
  descripcion: string;
  formula_calculo: string;
  unidad_medida: string;
  frecuencia_calculo: FrecuenciaCalculo;
  activo: boolean;
}

interface PermisoFila {
  rol: RolResponse;
  puede_ver: boolean;
  puede_exportar: boolean;
  existe: boolean;
  guardando: boolean;
}

const FORM_VACIO: KpiForm = {
  id_area: null,
  id_categoria: null,
  id_fuente: null,
  nombre_kpi: '',
  descripcion: '',
  formula_calculo: '',
  unidad_medida: '',
  frecuencia_calculo: 'MENSUAL',
  activo: true,
};

@Component({
  selector: 'app-kpis',
  imports: [AppShell, FormsModule, RouterLink],
  templateUrl: './kpis.html',
  styleUrl: './kpis.scss',
})
export class Kpis implements OnInit {
  readonly frecuencias = FRECUENCIAS_CALCULO;

  readonly kpis = signal<KPIResponse[]>([]);
  readonly areas = signal<AreaResponse[]>([]);
  readonly categorias = signal<CategoriaKPIResponse[]>([]);
  readonly fuentes = signal<FuenteDatosResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: KpiForm = { ...FORM_VACIO };

  readonly permisosPanelKpiId = signal<number | null>(null);
  readonly permisosForm = signal<PermisoFila[]>([]);
  readonly permisosLoading = signal(false);

  constructor(
    readonly auth: AuthService,
    private readonly kpiService: KpiService,
    private readonly areaService: AreaService,
    private readonly categoriaService: CategoriaKpiService,
    private readonly fuenteService: FuenteDatosService,
    private readonly rolService: RolService,
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.areaService.listar().subscribe({ next: (areas) => this.areas.set(areas) });
    this.categoriaService.listar().subscribe({ next: (categorias) => this.categorias.set(categorias) });
    this.fuenteService.listar().subscribe({ next: (fuentes) => this.fuentes.set(fuentes) });
  }

  cargar(): void {
    this.loading.set(true);
    this.kpiService.listar().subscribe({
      next: (kpis) => {
        this.kpis.set(kpis);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar los KPIs.'));
        this.loading.set(false);
      },
    });
  }

  nombreArea(id: number): string {
    return this.areas().find((a) => a.id_area === id)?.nombre_area ?? `#${id}`;
  }

  nombreCategoria(id: number): string {
    return this.categorias().find((c) => c.id_categoria === id)?.nombre_categoria ?? `#${id}`;
  }

  nombreFuente(id: number): string {
    return this.fuentes().find((f) => f.id_fuente === id)?.nombre_fuente ?? `#${id}`;
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(kpi: KPIResponse): void {
    this.editingId.set(kpi.id_kpi);
    this.form = {
      id_area: kpi.id_area,
      id_categoria: kpi.id_categoria,
      id_fuente: kpi.id_fuente,
      nombre_kpi: kpi.nombre_kpi,
      descripcion: kpi.descripcion,
      formula_calculo: kpi.formula_calculo,
      unidad_medida: kpi.unidad_medida,
      frecuencia_calculo: kpi.frecuencia_calculo,
      activo: kpi.activo,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre_kpi.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 150) {
      this.formError.set('El nombre debe tener entre 2 y 150 caracteres.');
      return;
    }
    if (this.form.descripcion.length > 500) {
      this.formError.set('La descripción no puede superar los 500 caracteres.');
      return;
    }
    if (this.form.unidad_medida.length > 50) {
      this.formError.set('La unidad de medida no puede superar los 50 caracteres.');
      return;
    }
    if (this.form.id_area === null || this.form.id_categoria === null || this.form.id_fuente === null) {
      this.formError.set('Elegí área, categoría y fuente de datos.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = {
      id_area: this.form.id_area,
      id_categoria: this.form.id_categoria,
      id_fuente: this.form.id_fuente,
      nombre_kpi: nombre,
      descripcion: this.form.descripcion.trim(),
      formula_calculo: this.form.formula_calculo.trim(),
      unidad_medida: this.form.unidad_medida.trim(),
      frecuencia_calculo: this.form.frecuencia_calculo,
      activo: this.form.activo,
    };

    const request$ =
      editingId === null ? this.kpiService.crear(payload) : this.kpiService.actualizar(editingId, payload);

    request$.subscribe({
      next: (kpi) => {
        this.kpis.update((lista) =>
          editingId === null ? [...lista, kpi] : lista.map((k) => (k.id_kpi === kpi.id_kpi ? kpi : k)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar el KPI.'));
      },
    });
  }

  eliminar(kpi: KPIResponse): void {
    if (!confirm(`¿Eliminar el KPI "${kpi.nombre_kpi}"?`)) {
      return;
    }

    this.kpiService.eliminar(kpi.id_kpi).subscribe({
      next: () => this.kpis.update((lista) => lista.filter((k) => k.id_kpi !== kpi.id_kpi)),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo eliminar el KPI.')),
    });
  }

  togglePermisosPanel(kpi: KPIResponse): void {
    if (this.permisosPanelKpiId() === kpi.id_kpi) {
      this.permisosPanelKpiId.set(null);
      return;
    }

    this.permisosPanelKpiId.set(kpi.id_kpi);
    this.cargarPermisos(kpi);
  }

  private cargarPermisos(kpi: KPIResponse): void {
    this.permisosLoading.set(true);
    this.rolService.listar().subscribe({
      next: (catalogoRoles) => {
        this.kpiService.listarPermisos(kpi.id_kpi).subscribe({
          next: (permisos) => {
            const porRol = new Map(permisos.map((p) => [p.id_rol, p]));
            this.permisosForm.set(
              catalogoRoles.map((rol) => {
                const existente = porRol.get(rol.id_rol);
                return {
                  rol,
                  puede_ver: existente?.puede_ver ?? false,
                  puede_exportar: existente?.puede_exportar ?? false,
                  existe: !!existente,
                  guardando: false,
                };
              }),
            );
            this.permisosLoading.set(false);
          },
          error: () => this.permisosLoading.set(false),
        });
      },
      error: () => this.permisosLoading.set(false),
    });
  }

  guardarPermiso(kpi: KPIResponse, fila: PermisoFila): void {
    fila.guardando = true;
    this.kpiService
      .guardarPermiso(kpi.id_kpi, fila.rol.id_rol, {
        puede_ver: fila.puede_ver,
        puede_exportar: fila.puede_exportar,
      })
      .subscribe({
        next: () => {
          fila.guardando = false;
          fila.existe = true;
        },
        error: (err: HttpErrorResponse) => {
          fila.guardando = false;
          this.error.set(this.mensajeError(err, 'No se pudo guardar el permiso.'));
        },
      });
  }

  quitarPermiso(kpi: KPIResponse, fila: PermisoFila): void {
    fila.guardando = true;
    this.kpiService.eliminarPermiso(kpi.id_kpi, fila.rol.id_rol).subscribe({
      next: () => {
        fila.guardando = false;
        fila.existe = false;
        fila.puede_ver = false;
        fila.puede_exportar = false;
      },
      error: (err: HttpErrorResponse) => {
        fila.guardando = false;
        this.error.set(this.mensajeError(err, 'No se pudo quitar el permiso.'));
      },
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
