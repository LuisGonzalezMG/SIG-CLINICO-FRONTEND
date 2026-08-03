import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { LineChart, PuntoSerie } from '../../shared/line-chart/line-chart';
import { AuthService } from '../../core/services/auth.service';
import { KpiService } from '../../core/services/kpi.service';
import { MetaPeriodicaService } from '../../core/services/meta-periodica.service';
import { AreaService } from '../../core/services/area.service';
import { CategoriaKpiService } from '../../core/services/categoria-kpi.service';
import { FuenteDatosService } from '../../core/services/fuente-datos.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { KpiFichaResponse } from '../../core/models/kpi-ficha.model';
import { MetaPeriodicaResponse } from '../../core/models/meta-periodica.model';
import { AreaResponse } from '../../core/models/area.model';
import { CategoriaKPIResponse } from '../../core/models/categoria-kpi.model';
import { FuenteDatosResponse } from '../../core/models/fuente-datos.model';

interface MetaForm {
  periodo: string;
  valor_meta: number | null;
}

const META_FORM_VACIO: MetaForm = { periodo: '', valor_meta: null };

@Component({
  selector: 'app-kpi-ficha',
  imports: [AppShell, FormsModule, RouterLink, LineChart],
  templateUrl: './kpi-ficha.html',
  styleUrl: './kpi-ficha.scss',
})
export class KpiFicha implements OnInit {
  readonly loading = signal(false);
  readonly notFound = signal(false);
  readonly sinPermiso = signal(false);
  readonly error = signal('');
  readonly ficha = signal<KpiFichaResponse | null>(null);

  readonly areas = signal<AreaResponse[]>([]);
  readonly categorias = signal<CategoriaKPIResponse[]>([]);
  readonly fuentes = signal<FuenteDatosResponse[]>([]);

  ultimos = 12;

  readonly showMetaForm = signal(false);
  readonly editingMetaId = signal<number | null>(null);
  readonly metaError = signal('');
  readonly savingMeta = signal(false);
  metaForm: MetaForm = { ...META_FORM_VACIO };

  exportDesde = '';
  exportHasta = '';
  readonly exportError = signal('');
  readonly exporting = signal(false);

  private idKpi = 0;

  constructor(
    readonly auth: AuthService,
    private readonly route: ActivatedRoute,
    private readonly kpiService: KpiService,
    private readonly metaService: MetaPeriodicaService,
    private readonly areaService: AreaService,
    private readonly categoriaService: CategoriaKpiService,
    private readonly fuenteService: FuenteDatosService,
  ) {}

  ngOnInit(): void {
    this.areaService.listar().subscribe({ next: (areas) => this.areas.set(areas) });
    this.categoriaService.listar().subscribe({ next: (categorias) => this.categorias.set(categorias) });
    this.fuenteService.listar().subscribe({ next: (fuentes) => this.fuentes.set(fuentes) });

    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!Number.isNaN(id)) {
        this.idKpi = id;
        this.cargarFicha();
      }
    });
  }

  cargarFicha(): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.sinPermiso.set(false);
    this.error.set('');

    this.kpiService.obtenerFicha(this.idKpi, this.ultimos).subscribe({
      next: (ficha) => {
        this.ficha.set(ficha);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        if (err.status === 404) {
          this.notFound.set(true);
        } else if (err.status === 403) {
          this.sinPermiso.set(true);
        } else {
          this.error.set(this.mensajeError(err, 'No se pudo cargar la ficha del KPI.'));
        }
      },
    });
  }

  puntosTendencia(): PuntoSerie[] {
    const tendencia = this.ficha()?.tendencia ?? [];
    return [...tendencia]
      .sort((a, b) => new Date(a.fecha_referencia).getTime() - new Date(b.fecha_referencia).getTime())
      .map((r) => ({ fecha: r.fecha_referencia, valor: r.valor_calculado }));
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

  abrirCrearMeta(): void {
    this.editingMetaId.set(null);
    this.metaForm = { ...META_FORM_VACIO };
    this.metaError.set('');
    this.showMetaForm.set(true);
  }

  abrirEditarMeta(meta: MetaPeriodicaResponse): void {
    this.editingMetaId.set(meta.id_meta);
    this.metaForm = { periodo: meta.periodo, valor_meta: meta.valor_meta };
    this.metaError.set('');
    this.showMetaForm.set(true);
  }

  cerrarMetaForm(): void {
    this.showMetaForm.set(false);
  }

  guardarMeta(): void {
    const periodo = this.metaForm.periodo.trim();
    const editingId = this.editingMetaId();

    if (!periodo) {
      this.metaError.set('Ingresá el periodo.');
      return;
    }
    if (this.metaForm.valor_meta === null) {
      this.metaError.set('Ingresá el valor meta.');
      return;
    }

    this.metaError.set('');
    this.savingMeta.set(true);
    const payload = { id_kpi: this.idKpi, periodo, valor_meta: this.metaForm.valor_meta };

    const request$ =
      editingId === null ? this.metaService.crear(payload) : this.metaService.actualizar(editingId, payload);

    request$.subscribe({
      next: () => {
        this.savingMeta.set(false);
        this.showMetaForm.set(false);
        this.cargarFicha();
      },
      error: (err: HttpErrorResponse) => {
        this.savingMeta.set(false);
        this.metaError.set(this.mensajeError(err, 'No se pudo guardar la meta.'));
      },
    });
  }

  eliminarMeta(meta: MetaPeriodicaResponse): void {
    if (!confirm(`¿Eliminar la meta del periodo "${meta.periodo}"?`)) {
      return;
    }

    this.metaService.eliminar(meta.id_meta).subscribe({
      next: () => this.cargarFicha(),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo eliminar la meta.')),
    });
  }

  exportarCsv(): void {
    this.exportError.set('');
    this.exporting.set(true);

    this.kpiService
      .exportarHistorialCsv(this.idKpi, this.exportDesde || undefined, this.exportHasta || undefined)
      .subscribe({
        next: (response) => {
          this.exporting.set(false);
          const blob = response.body;
          if (!blob) {
            return;
          }

          const disposition = response.headers.get('Content-Disposition') ?? '';
          const match = /filename="?([^"]+)"?/.exec(disposition);
          const filename = match ? match[1] : `historial_kpi_${this.idKpi}.csv`;

          const url = window.URL.createObjectURL(blob);
          const enlace = document.createElement('a');
          enlace.href = url;
          enlace.download = filename;
          enlace.click();
          window.URL.revokeObjectURL(url);
        },
        error: (err: HttpErrorResponse) => {
          this.exporting.set(false);
          this.resolverErrorBlob(err).then((mensaje) => this.exportError.set(mensaje));
        },
      });
  }

  private async resolverErrorBlob(err: HttpErrorResponse): Promise<string> {
    const fallback = 'No se pudo exportar el historial.';

    if (!(err.error instanceof Blob)) {
      return fallback;
    }

    try {
      const texto = await err.error.text();
      const body = JSON.parse(texto) as ApiResponse<unknown>;
      return body?.error && err.status !== 400 ? body.error : fallback;
    } catch {
      return fallback;
    }
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
