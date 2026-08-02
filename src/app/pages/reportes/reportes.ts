import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { ReporteService } from '../../core/services/reporte.service';
import { PlantillaReporteService } from '../../core/services/plantilla-reporte.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { PlantillaReporteResponse } from '../../core/models/plantilla-reporte.model';
import { UsuarioResponse } from '../../core/models/usuario.model';
import { FormatoReporte, ReporteGeneradoResponse } from '../../core/models/reporte-generado.model';

interface FiltroForm {
  idPlantilla: number | null;
  idUsuario: number | null;
}

interface GenerarForm {
  id_plantilla: number | null;
  periodo_inicio: string;
  periodo_fin: string;
  formato: FormatoReporte | null;
}

const FILTRO_VACIO: FiltroForm = { idPlantilla: null, idUsuario: null };
const GENERAR_VACIO: GenerarForm = {
  id_plantilla: null,
  periodo_inicio: '',
  periodo_fin: '',
  formato: null,
};

@Component({
  selector: 'app-reportes',
  imports: [AppShell, FormsModule, DatePipe],
  templateUrl: './reportes.html',
  styleUrl: './reportes.scss',
})
export class Reportes implements OnInit {
  readonly reportes = signal<ReporteGeneradoResponse[]>([]);
  readonly plantillas = signal<PlantillaReporteResponse[]>([]);
  readonly usuarios = signal<UsuarioResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  filtro: FiltroForm = { ...FILTRO_VACIO };

  readonly showGenerar = signal(false);
  readonly generarError = signal('');
  readonly generarMensaje = signal('');
  readonly generando = signal(false);
  generarForm: GenerarForm = { ...GENERAR_VACIO };

  constructor(
    readonly auth: AuthService,
    private readonly reporteService: ReporteService,
    private readonly plantillaService: PlantillaReporteService,
    private readonly usuarioService: UsuarioService,
  ) {}

  ngOnInit(): void {
    this.plantillaService.listar().subscribe({ next: (plantillas) => this.plantillas.set(plantillas) });
    this.usuarioService.listar().subscribe({ next: (usuarios) => this.usuarios.set(usuarios) });
    this.cargar();
  }

  get plantillasActivas(): PlantillaReporteResponse[] {
    return this.plantillas().filter((p) => p.activo);
  }

  get plantillaSeleccionada(): PlantillaReporteResponse | undefined {
    return this.plantillas().find((p) => p.id_plantilla === this.generarForm.id_plantilla);
  }

  get requiereFormato(): boolean {
    return this.plantillaSeleccionada?.formato_salida === 'AMBOS';
  }

  nombrePlantilla(id: number): string {
    return this.plantillas().find((p) => p.id_plantilla === id)?.nombre_plantilla ?? `#${id}`;
  }

  nombreUsuario(id: number): string {
    const usuario = this.usuarios().find((u) => u.id_usuario === id);
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : `#${id}`;
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  cargar(): void {
    this.loading.set(true);
    this.error.set('');

    const filtros = {
      id_plantilla: this.filtro.idPlantilla ?? undefined,
      id_usuario: this.filtro.idUsuario ?? undefined,
    };

    this.reporteService.listar(filtros).subscribe({
      next: (reportes) => {
        this.reportes.set(reportes);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar los reportes.'));
        this.loading.set(false);
      },
    });
  }

  limpiarFiltro(): void {
    this.filtro = { ...FILTRO_VACIO };
    this.cargar();
  }

  abrirGenerar(): void {
    this.generarForm = { ...GENERAR_VACIO };
    this.generarError.set('');
    this.generarMensaje.set('');
    this.showGenerar.set(true);
  }

  cerrarGenerar(): void {
    this.showGenerar.set(false);
  }

  generar(): void {
    const f = this.generarForm;

    if (f.id_plantilla === null) {
      this.generarError.set('Elegí una plantilla.');
      return;
    }
    if (!f.periodo_inicio || !f.periodo_fin) {
      this.generarError.set('Completá el periodo.');
      return;
    }
    if (f.periodo_inicio > f.periodo_fin) {
      this.generarError.set('El periodo de inicio no puede ser posterior al periodo de fin.');
      return;
    }
    if (this.requiereFormato && !f.formato) {
      this.generarError.set('Esta plantilla admite PDF y Excel: elegí uno.');
      return;
    }

    this.generarError.set('');
    this.generarMensaje.set('');
    this.generando.set(true);

    this.reporteService
      .generar({
        id_plantilla: f.id_plantilla,
        periodo_inicio: f.periodo_inicio,
        periodo_fin: f.periodo_fin,
        ...(this.requiereFormato && f.formato ? { formato: f.formato } : {}),
      })
      .subscribe({
        next: (reporte) => {
          this.generando.set(false);
          this.generarMensaje.set(`Reporte generado: ${reporte.codigo_reporte}`);
          this.reportes.update((lista) => [reporte, ...lista]);
        },
        error: (err: HttpErrorResponse) => {
          this.generando.set(false);
          this.generarError.set(this.mensajeError(err, 'No se pudo generar el reporte.'));
        },
      });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
