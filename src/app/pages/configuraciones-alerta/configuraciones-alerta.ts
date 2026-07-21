import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { ConfiguracionAlertaService } from '../../core/services/configuracion-alerta.service';
import { KpiService } from '../../core/services/kpi.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { KPIResponse } from '../../core/models/kpi.model';
import { UsuarioResponse } from '../../core/models/usuario.model';
import { AlertaSuscripcionResponse } from '../../core/models/alerta-suscripcion.model';
import {
  ConfiguracionAlertaResponse,
  TIPOS_UMBRAL,
  TipoUmbral,
} from '../../core/models/configuracion-alerta.model';

interface ConfigForm {
  id_kpi: number | null;
  tipo_umbral: TipoUmbral;
  valor_umbral: number | null;
  activo: boolean;
}

const FORM_VACIO: ConfigForm = {
  id_kpi: null,
  tipo_umbral: 'SUPERIOR',
  valor_umbral: null,
  activo: true,
};

@Component({
  selector: 'app-configuraciones-alerta',
  imports: [AppShell, FormsModule],
  templateUrl: './configuraciones-alerta.html',
  styleUrl: './configuraciones-alerta.scss',
})
export class ConfiguracionesAlerta implements OnInit {
  readonly tiposUmbral = TIPOS_UMBRAL;

  readonly configuraciones = signal<ConfiguracionAlertaResponse[]>([]);
  readonly kpis = signal<KPIResponse[]>([]);
  readonly usuarios = signal<UsuarioResponse[]>([]);
  readonly misSuscripciones = signal<Set<number>>(new Set());
  readonly suscribiendo = signal<Set<number>>(new Set());
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: ConfigForm = { ...FORM_VACIO };

  readonly suscriptoresPanelId = signal<number | null>(null);
  readonly suscriptores = signal<AlertaSuscripcionResponse[]>([]);
  readonly suscriptoresLoading = signal(false);

  constructor(
    readonly auth: AuthService,
    private readonly configService: ConfiguracionAlertaService,
    private readonly kpiService: KpiService,
    private readonly usuarioService: UsuarioService,
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.kpiService.listar().subscribe({ next: (kpis) => this.kpis.set(kpis) });
    this.usuarioService.listar().subscribe({ next: (usuarios) => this.usuarios.set(usuarios) });
    this.usuarioService.misSuscripciones().subscribe({
      next: (subs) => this.misSuscripciones.set(new Set(subs.map((s) => s.id_config_alerta))),
    });
  }

  cargar(): void {
    this.loading.set(true);
    this.configService.listar().subscribe({
      next: (configuraciones) => {
        this.configuraciones.set(configuraciones);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar las configuraciones.'));
        this.loading.set(false);
      },
    });
  }

  nombreKpi(id: number): string {
    return this.kpis().find((k) => k.id_kpi === id)?.nombre_kpi ?? `#${id}`;
  }

  estoySuscrito(config: ConfiguracionAlertaResponse): boolean {
    return this.misSuscripciones().has(config.id_config_alerta);
  }

  estaCambiandoSuscripcion(config: ConfiguracionAlertaResponse): boolean {
    return this.suscribiendo().has(config.id_config_alerta);
  }

  toggleSuscripcion(config: ConfiguracionAlertaResponse): void {
    const id = config.id_config_alerta;
    const estabaSuscrito = this.estoySuscrito(config);
    this.suscribiendo.update((set) => new Set(set).add(id));

    const onExito = () => {
      this.misSuscripciones.update((set) => {
        const nuevo = new Set(set);
        estabaSuscrito ? nuevo.delete(id) : nuevo.add(id);
        return nuevo;
      });
      this.suscribiendo.update((set) => {
        const nuevo = new Set(set);
        nuevo.delete(id);
        return nuevo;
      });
    };

    const onError = (err: HttpErrorResponse) => {
      this.suscribiendo.update((set) => {
        const nuevo = new Set(set);
        nuevo.delete(id);
        return nuevo;
      });
      this.error.set(this.mensajeError(err, 'No se pudo actualizar la suscripción.'));
    };

    if (estabaSuscrito) {
      this.configService.desuscribirme(id).subscribe({ next: onExito, error: onError });
    } else {
      this.configService.suscribirme(id).subscribe({ next: onExito, error: onError });
    }
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(config: ConfiguracionAlertaResponse): void {
    this.editingId.set(config.id_config_alerta);
    this.form = {
      id_kpi: config.id_kpi,
      tipo_umbral: config.tipo_umbral,
      valor_umbral: config.valor_umbral,
      activo: config.activo,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const editingId = this.editingId();

    if (this.form.id_kpi === null) {
      this.formError.set('Elegí un KPI.');
      return;
    }
    if (this.form.valor_umbral === null) {
      this.formError.set('Ingresá el valor del umbral.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);
    const payload = {
      id_kpi: this.form.id_kpi,
      tipo_umbral: this.form.tipo_umbral,
      valor_umbral: this.form.valor_umbral,
      activo: this.form.activo,
    };

    const request$ =
      editingId === null ? this.configService.crear(payload) : this.configService.actualizar(editingId, payload);

    request$.subscribe({
      next: (config) => {
        this.configuraciones.update((lista) =>
          editingId === null
            ? [...lista, config]
            : lista.map((c) => (c.id_config_alerta === config.id_config_alerta ? config : c)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.formError.set(this.mensajeError(err, 'No se pudo guardar la configuración.'));
      },
    });
  }

  eliminar(config: ConfiguracionAlertaResponse): void {
    if (!confirm(`¿Eliminar esta configuración de alerta sobre "${this.nombreKpi(config.id_kpi)}"?`)) {
      return;
    }

    this.configService.eliminar(config.id_config_alerta).subscribe({
      next: () =>
        this.configuraciones.update((lista) =>
          lista.filter((c) => c.id_config_alerta !== config.id_config_alerta),
        ),
      error: (err: HttpErrorResponse) => {
        if (err.status === 409) {
          this.error.set('No se puede eliminar: esta configuración ya generó alertas.');
          return;
        }
        this.error.set(this.mensajeError(err, 'No se pudo eliminar la configuración.'));
      },
    });
  }

  nombreUsuario(idUsuario: number): string {
    const usuario = this.usuarios().find((u) => u.id_usuario === idUsuario);
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : `#${idUsuario}`;
  }

  toggleSuscriptoresPanel(config: ConfiguracionAlertaResponse): void {
    if (this.suscriptoresPanelId() === config.id_config_alerta) {
      this.suscriptoresPanelId.set(null);
      return;
    }

    this.suscriptoresPanelId.set(config.id_config_alerta);
    this.suscriptoresLoading.set(true);
    this.configService.listarSuscriptores(config.id_config_alerta).subscribe({
      next: (suscriptores) => {
        this.suscriptores.set(suscriptores);
        this.suscriptoresLoading.set(false);
      },
      error: () => this.suscriptoresLoading.set(false),
    });
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
