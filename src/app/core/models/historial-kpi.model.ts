export interface HistorialKPIResponse {
  id_historial: number;
  id_kpi: number;
  fecha_referencia: string;
  valor_calculado: number;
  fecha_carga: string;
}

export interface CrearHistorialKPIRequest {
  id_kpi: number;
  fecha_referencia: string;
  valor_calculado: number;
}

export interface GenerarSinteticoRequest {
  id_kpi: number;
  fecha_desde: string;
  fecha_hasta: string;
  valor_min: number;
  valor_max: number;
}

export interface HistorialKPIFiltros {
  id_kpi?: number;
  desde?: string;
  hasta?: string;
}
