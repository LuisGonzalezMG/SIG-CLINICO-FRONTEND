export type FormatoReporte = 'PDF' | 'EXCEL';

export interface ReporteGeneradoResponse {
  id_reporte: number;
  id_plantilla: number;
  id_usuario: number;
  codigo_reporte: string;
  fecha_generacion: string;
  periodo_inicio: string;
  periodo_fin: string;
  formato_generado: FormatoReporte;
  hash_sha256: string;
  tamanio_bytes: number;
}

export interface GenerarReporteRequest {
  id_plantilla: number;
  periodo_inicio: string;
  periodo_fin: string;
  formato?: FormatoReporte;
}

export interface ReporteFiltros {
  id_plantilla?: number;
  id_usuario?: number;
}
