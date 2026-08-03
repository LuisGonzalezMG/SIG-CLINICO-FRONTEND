export type EstadoAlerta = 'PENDIENTE_ENVIO' | 'ENVIADA' | 'FALLO_ENVIO';

export interface AlertaGeneradaResponse {
  id_alerta: number;
  id_config_alerta: number;
  id_historial_kpi: number;
  fecha_generacion: string;
  valor_disparador: number;
  estado: EstadoAlerta;
  reconocida: boolean;
  id_usuario_reconocio: number | null;
  fecha_reconocimiento: string | null;
  nota_reconocimiento: string | null;
}

export interface ReconocerAlertaRequest {
  nota?: string;
}

export interface AlertaFiltros {
  config_alerta_id?: number;
  reconocida?: boolean;
  /** Solo las alertas de configuraciones a las que el usuario autenticado está suscrito. */
  mias?: boolean;
}
