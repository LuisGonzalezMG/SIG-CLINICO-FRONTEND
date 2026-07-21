import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { HistorialKpiService } from '../../core/services/historial-kpi.service';
import { KpiService } from '../../core/services/kpi.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { KPIResponse } from '../../core/models/kpi.model';
import { HistorialKPIResponse } from '../../core/models/historial-kpi.model';

interface FiltroForm {
  idKpi: number | null;
  desde: string;
  hasta: string;
}

interface GeneradorForm {
  id_kpi: number | null;
  fecha_desde: string;
  fecha_hasta: string;
  valor_min: number | null;
  valor_max: number | null;
}

interface ManualForm {
  id_kpi: number | null;
  fecha_referencia: string;
  valor_calculado: number | null;
}

const FILTRO_VACIO: FiltroForm = { idKpi: null, desde: '', hasta: '' };
const GENERADOR_VACIO: GeneradorForm = {
  id_kpi: null,
  fecha_desde: '',
  fecha_hasta: '',
  valor_min: null,
  valor_max: null,
};
const MANUAL_VACIO: ManualForm = { id_kpi: null, fecha_referencia: '', valor_calculado: null };

@Component({
  selector: 'app-historial-kpi',
  imports: [AppShell, FormsModule, DatePipe],
  templateUrl: './historial-kpi.html',
  styleUrl: './historial-kpi.scss',
})
export class HistorialKpi implements OnInit {
  readonly kpis = signal<KPIResponse[]>([]);
  readonly registros = signal<HistorialKPIResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  filtro: FiltroForm = { ...FILTRO_VACIO };

  readonly showGenerador = signal(false);
  readonly generadorError = signal('');
  readonly generadorMensaje = signal('');
  readonly generando = signal(false);
  generadorForm: GeneradorForm = { ...GENERADOR_VACIO };

  readonly showManual = signal(false);
  readonly manualError = signal('');
  readonly guardandoManual = signal(false);
  manualForm: ManualForm = { ...MANUAL_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly historialService: HistorialKpiService,
    private readonly kpiService: KpiService,
  ) {}

  ngOnInit(): void {
    this.kpiService.listar().subscribe({ next: (kpis) => this.kpis.set(kpis) });
    this.cargar();
  }

  nombreKpi(id: number): string {
    return this.kpis().find((k) => k.id_kpi === id)?.nombre_kpi ?? `#${id}`;
  }

  cargar(): void {
    this.loading.set(true);
    this.error.set('');

    const filtros = {
      id_kpi: this.filtro.idKpi ?? undefined,
      desde: this.filtro.desde || undefined,
      hasta: this.filtro.hasta || undefined,
    };

    this.historialService.listar(filtros).subscribe({
      next: (registros) => {
        this.registros.set(registros);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudo cargar el historial.'));
        this.loading.set(false);
      },
    });
  }

  limpiarFiltro(): void {
    this.filtro = { ...FILTRO_VACIO };
    this.cargar();
  }

  eliminar(registro: HistorialKPIResponse): void {
    if (!confirm('¿Eliminar este registro de historial? No se puede deshacer.')) {
      return;
    }

    this.historialService.eliminar(registro.id_historial).subscribe({
      next: () =>
        this.registros.update((lista) =>
          lista.filter((r) => r.id_historial !== registro.id_historial),
        ),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo eliminar el registro.')),
    });
  }

  abrirGenerador(): void {
    this.generadorForm = { ...GENERADOR_VACIO };
    this.generadorError.set('');
    this.generadorMensaje.set('');
    this.showGenerador.set(true);
  }

  cerrarGenerador(): void {
    this.showGenerador.set(false);
  }

  generar(): void {
    const f = this.generadorForm;

    if (f.id_kpi === null) {
      this.generadorError.set('Elegí un KPI.');
      return;
    }
    if (!f.fecha_desde || !f.fecha_hasta) {
      this.generadorError.set('Completá el rango de fechas.');
      return;
    }
    if (f.fecha_desde > f.fecha_hasta) {
      this.generadorError.set('La fecha desde no puede ser posterior a la fecha hasta.');
      return;
    }
    if (f.valor_min === null || f.valor_max === null) {
      this.generadorError.set('Completá el valor mínimo y máximo.');
      return;
    }
    if (f.valor_min > f.valor_max) {
      this.generadorError.set('El valor mínimo no puede ser mayor al máximo.');
      return;
    }

    this.generadorError.set('');
    this.generadorMensaje.set('');
    this.generando.set(true);

    this.historialService
      .generarSintetico({
        id_kpi: f.id_kpi,
        fecha_desde: f.fecha_desde,
        fecha_hasta: f.fecha_hasta,
        valor_min: f.valor_min,
        valor_max: f.valor_max,
      })
      .subscribe({
        next: (creados) => {
          this.generando.set(false);
          this.generadorMensaje.set(`Se generaron ${creados.length} registro(s).`);
          this.filtro = { idKpi: f.id_kpi, desde: f.fecha_desde, hasta: f.fecha_hasta };
          this.cargar();
        },
        error: (err: HttpErrorResponse) => {
          this.generando.set(false);
          this.generadorError.set(this.mensajeError(err, 'No se pudo generar el historial sintético.'));
        },
      });
  }

  abrirManual(): void {
    this.manualForm = { ...MANUAL_VACIO };
    this.manualError.set('');
    this.showManual.set(true);
  }

  cerrarManual(): void {
    this.showManual.set(false);
  }

  guardarManual(): void {
    const f = this.manualForm;

    if (f.id_kpi === null) {
      this.manualError.set('Elegí un KPI.');
      return;
    }
    if (!f.fecha_referencia) {
      this.manualError.set('Elegí una fecha de referencia.');
      return;
    }
    if (f.valor_calculado === null) {
      this.manualError.set('Ingresá el valor calculado.');
      return;
    }

    this.manualError.set('');
    this.guardandoManual.set(true);

    this.historialService
      .crear({
        id_kpi: f.id_kpi,
        fecha_referencia: f.fecha_referencia,
        valor_calculado: f.valor_calculado,
      })
      .subscribe({
        next: (registro) => {
          this.guardandoManual.set(false);
          this.showManual.set(false);
          if (this.filtro.idKpi === null || this.filtro.idKpi === registro.id_kpi) {
            this.registros.update((lista) => [registro, ...lista]);
          }
        },
        error: (err: HttpErrorResponse) => {
          this.guardandoManual.set(false);
          this.manualError.set(this.mensajeError(err, 'No se pudo guardar el registro.'));
        },
      });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
