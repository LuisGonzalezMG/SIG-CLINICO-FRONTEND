import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { AlertaService } from '../../core/services/alerta.service';
import { ConfiguracionAlertaService } from '../../core/services/configuracion-alerta.service';
import { KpiService } from '../../core/services/kpi.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { AlertaGeneradaResponse } from '../../core/models/alerta-generada.model';
import { ConfiguracionAlertaResponse } from '../../core/models/configuracion-alerta.model';
import { KPIResponse } from '../../core/models/kpi.model';

type FiltroReconocida = 'pendientes' | 'reconocidas' | 'todas';
type FiltroAlcance = 'mias' | 'todas';

@Component({
  selector: 'app-alertas',
  imports: [AppShell, FormsModule, DatePipe],
  templateUrl: './alertas.html',
  styleUrl: './alertas.scss',
})
export class Alertas implements OnInit {
  readonly alertas = signal<AlertaGeneradaResponse[]>([]);
  readonly configuraciones = signal<ConfiguracionAlertaResponse[]>([]);
  readonly kpis = signal<KPIResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  filtro: FiltroReconocida = 'pendientes';
  alcance: FiltroAlcance = 'mias';

  readonly evaluando = signal(false);
  readonly evaluarMensaje = signal('');

  readonly reconociendo = signal<Set<number>>(new Set());
  notaPorAlerta: Record<number, string> = {};

  constructor(
    readonly auth: AuthService,
    private readonly alertaService: AlertaService,
    private readonly configService: ConfiguracionAlertaService,
    private readonly kpiService: KpiService,
  ) {}

  ngOnInit(): void {
    this.configService.listar().subscribe({ next: (configuraciones) => this.configuraciones.set(configuraciones) });
    this.kpiService.listar().subscribe({ next: (kpis) => this.kpis.set(kpis) });
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.error.set('');

    const filtros = {
      ...(this.filtro === 'todas' ? {} : { reconocida: this.filtro === 'reconocidas' }),
      ...(this.alcance === 'mias' ? { mias: true } : {}),
    };

    this.alertaService.listar(filtros).subscribe({
      next: (alertas) => {
        this.alertas.set(alertas);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las alertas.'));
        this.loading.set(false);
      },
    });
  }

  cambiarFiltro(filtro: FiltroReconocida): void {
    this.filtro = filtro;
    this.cargar();
  }

  cambiarAlcance(alcance: FiltroAlcance): void {
    this.alcance = alcance;
    this.cargar();
  }

  nombreKpiDeAlerta(alerta: AlertaGeneradaResponse): string {
    const config = this.configuraciones().find((c) => c.id_config_alerta === alerta.id_config_alerta);
    if (!config) {
      return `configuración #${alerta.id_config_alerta}`;
    }
    return this.kpis().find((k) => k.id_kpi === config.id_kpi)?.nombre_kpi ?? `KPI #${config.id_kpi}`;
  }

  estaReconociendo(alerta: AlertaGeneradaResponse): boolean {
    return this.reconociendo().has(alerta.id_alerta);
  }

  reconocer(alerta: AlertaGeneradaResponse): void {
    const id = alerta.id_alerta;
    const nota = this.notaPorAlerta[id]?.trim() || undefined;

    this.reconociendo.update((set) => new Set(set).add(id));

    this.alertaService.reconocer(id, nota).subscribe({
      next: (actualizada) => {
        this.reconociendo.update((set) => {
          const nuevo = new Set(set);
          nuevo.delete(id);
          return nuevo;
        });
        delete this.notaPorAlerta[id];

        if (this.filtro === 'pendientes') {
          this.alertas.update((lista) => lista.filter((a) => a.id_alerta !== id));
        } else {
          this.alertas.update((lista) =>
            lista.map((a) => (a.id_alerta === id ? actualizada : a)),
          );
        }
      },
      error: (err: HttpErrorResponse) => {
        this.reconociendo.update((set) => {
          const nuevo = new Set(set);
          nuevo.delete(id);
          return nuevo;
        });
        this.error.set(this.mensajeError(err, 'No se pudo reconocer la alerta.'));
      },
    });
  }

  evaluar(): void {
    this.evaluando.set(true);
    this.evaluarMensaje.set('');

    this.alertaService.evaluar().subscribe({
      next: (creadas) => {
        this.evaluando.set(false);
        this.evaluarMensaje.set(
          creadas.length === 0
            ? 'Se evaluaron las configuraciones activas: no se disparó ninguna alerta nueva.'
            : `Se generaron ${creadas.length} alerta(s) nueva(s).`,
        );
        this.cargar();
      },
      error: (err: HttpErrorResponse) => {
        this.evaluando.set(false);
        this.error.set(this.mensajeError(err, 'No se pudo evaluar las alertas.'));
      },
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
