import { Component, OnInit, signal } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { CategoriaKpiService } from '../../core/services/categoria-kpi.service';
import { AlertaService } from '../../core/services/alerta.service';
import { ReporteService } from '../../core/services/reporte.service';
import { UsuarioResponse } from '../../core/models/usuario.model';
import { DashboardKpiResponse, Semaforo } from '../../core/models/dashboard.model';
import { CategoriaKPIResponse } from '../../core/models/categoria-kpi.model';
import { AlertaGeneradaResponse } from '../../core/models/alerta-generada.model';
import { ReporteGeneradoResponse } from '../../core/models/reporte-generado.model';
import { ApiResponse } from '../../core/models/api-response.model';
import { PREFERENCIAS_VACIAS, PreferenciasDashboard } from '../../core/models/preferencias-dashboard.model';

@Component({
  selector: 'app-dashboard',
  imports: [AppShell, DatePipe, FormsModule, RouterLink, NgClass],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  readonly usuario = signal<UsuarioResponse | null>(null);

  readonly categorias = signal<CategoriaKPIResponse[]>([]);
  filtroCategoria: number | null = null;

  readonly kpisDashboard = signal<DashboardKpiResponse[]>([]);
  readonly loadingDashboard = signal(false);
  readonly errorDashboard = signal('');
  readonly mostrarOcultos = signal(false);

  preferencias: PreferenciasDashboard = { ...PREFERENCIAS_VACIAS };

  readonly alertasPendientes = signal<AlertaGeneradaResponse[]>([]);
  readonly cargandoAlertas = signal(false);
  readonly errorAlertas = signal('');
  readonly reportesRecientes = signal<ReporteGeneradoResponse[]>([]);

  constructor(
    readonly auth: AuthService,
    private readonly usuarioService: UsuarioService,
    private readonly dashboardService: DashboardService,
    private readonly categoriaService: CategoriaKpiService,
    private readonly alertaService: AlertaService,
    private readonly reporteService: ReporteService,
  ) {}

  ngOnInit(): void {
    this.usuario.set(this.auth.currentUser());

    this.usuarioService.me().subscribe({
      next: (usuario) => {
        this.auth.setCurrentUser(usuario);
        this.usuario.set(usuario);
        this.usuarioService.listarRoles(usuario.id_usuario).subscribe({
          next: (roles) => this.auth.setRoles(roles),
        });

        this.reporteService.listar({ id_usuario: usuario.id_usuario }).subscribe({
          next: (reportes) => {
            const ordenados = [...reportes].sort(
              (a, b) => new Date(b.fecha_generacion).getTime() - new Date(a.fecha_generacion).getTime(),
            );
            this.reportesRecientes.set(ordenados.slice(0, 5));
          },
        });
      },
    });

    this.categoriaService.listar().subscribe({ next: (categorias) => this.categorias.set(categorias) });

    this.cargarAlertasPendientes();

    this.usuarioService.obtenerPreferenciasDashboard().subscribe({
      next: (pref) => {
        this.preferencias = pref ? this.parsearPreferencias(pref.preferencias_json) : { ...PREFERENCIAS_VACIAS };
        this.cargarDashboard();
      },
      error: () => this.cargarDashboard(),
    });
  }

  alertasPendientesVisibles(): AlertaGeneradaResponse[] {
    return this.alertasPendientes().slice(0, 5);
  }

  cargarAlertasPendientes(): void {
    this.cargandoAlertas.set(true);
    this.errorAlertas.set('');

    this.alertaService.listar({ mias: true, reconocida: false }).subscribe({
      next: (alertas) => {
        this.alertasPendientes.set(alertas);
        this.cargandoAlertas.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorAlertas.set(this.mensajeError(err, 'No se pudieron cargar las alertas pendientes.'));
        this.cargandoAlertas.set(false);
      },
    });
  }

  cargarDashboard(): void {
    this.loadingDashboard.set(true);
    this.errorDashboard.set('');

    this.dashboardService.obtener(this.filtroCategoria ?? undefined).subscribe({
      next: (kpis) => {
        this.kpisDashboard.set(kpis);
        this.loadingDashboard.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorDashboard.set(this.mensajeError(err, 'No se pudo cargar el dashboard.'));
        this.loadingDashboard.set(false);
      },
    });
  }

  cambiarCategoria(idCategoria: number | null): void {
    this.filtroCategoria = idCategoria;
    this.cargarDashboard();
  }

  kpisVisiblesOrdenados(): DashboardKpiResponse[] {
    const todos = this.kpisDashboard();
    const visibles = this.mostrarOcultos()
      ? todos
      : todos.filter((k) => !this.preferencias.ocultos.includes(k.id_kpi));

    const favoritos = visibles.filter((k) => this.preferencias.favoritos.includes(k.id_kpi));
    const resto = visibles.filter((k) => !this.preferencias.favoritos.includes(k.id_kpi));

    return [...this.ordenarSegunPreferencia(favoritos), ...this.ordenarSegunPreferencia(resto)];
  }

  private ordenarSegunPreferencia(lista: DashboardKpiResponse[]): DashboardKpiResponse[] {
    const indice = (id: number) => {
      const i = this.preferencias.orden.indexOf(id);
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    return [...lista].sort((a, b) => indice(a.id_kpi) - indice(b.id_kpi));
  }

  esFavorito(kpi: DashboardKpiResponse): boolean {
    return this.preferencias.favoritos.includes(kpi.id_kpi);
  }

  esOculto(kpi: DashboardKpiResponse): boolean {
    return this.preferencias.ocultos.includes(kpi.id_kpi);
  }

  toggleFavorito(kpi: DashboardKpiResponse): void {
    this.preferencias.favoritos = this.toggleEnLista(this.preferencias.favoritos, kpi.id_kpi);
    this.guardarPreferencias();
  }

  toggleOculto(kpi: DashboardKpiResponse): void {
    this.preferencias.ocultos = this.toggleEnLista(this.preferencias.ocultos, kpi.id_kpi);
    this.guardarPreferencias();
  }

  moverKpi(kpi: DashboardKpiResponse, direccion: -1 | 1): void {
    const listaActual = this.kpisVisiblesOrdenados();
    const posActual = listaActual.findIndex((k) => k.id_kpi === kpi.id_kpi);
    const posVecino = posActual + direccion;
    if (posVecino < 0 || posVecino >= listaActual.length) {
      return;
    }
    const vecino = listaActual[posVecino];

    this.asegurarEnOrden(kpi.id_kpi);
    this.asegurarEnOrden(vecino.id_kpi);
    const i1 = this.preferencias.orden.indexOf(kpi.id_kpi);
    const i2 = this.preferencias.orden.indexOf(vecino.id_kpi);
    [this.preferencias.orden[i1], this.preferencias.orden[i2]] = [
      this.preferencias.orden[i2],
      this.preferencias.orden[i1],
    ];
    this.guardarPreferencias();
  }

  claseSemaforo(semaforo: Semaforo): string {
    return {
      CRITICO: 'semaforo-critico',
      VIGILADO: 'semaforo-vigilado',
      SIN_ALERTAS_CONFIGURADAS: 'semaforo-neutro',
    }[semaforo];
  }

  etiquetaSemaforo(semaforo: Semaforo): string {
    return {
      CRITICO: 'Crítico',
      VIGILADO: 'Vigilado',
      SIN_ALERTAS_CONFIGURADAS: 'Sin vigilancia',
    }[semaforo];
  }

  private toggleEnLista(lista: number[], id: number): number[] {
    return lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
  }

  private asegurarEnOrden(id: number): void {
    if (!this.preferencias.orden.includes(id)) {
      this.preferencias.orden.push(id);
    }
  }

  private guardarPreferencias(): void {
    this.usuarioService.guardarPreferenciasDashboard(JSON.stringify(this.preferencias)).subscribe();
  }

  private parsearPreferencias(json: string): PreferenciasDashboard {
    try {
      const parsed = JSON.parse(json);
      return {
        ocultos: Array.isArray(parsed?.ocultos) ? parsed.ocultos : [],
        favoritos: Array.isArray(parsed?.favoritos) ? parsed.favoritos : [],
        orden: Array.isArray(parsed?.orden) ? parsed.orden : [],
      };
    } catch {
      return { ...PREFERENCIAS_VACIAS };
    }
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
