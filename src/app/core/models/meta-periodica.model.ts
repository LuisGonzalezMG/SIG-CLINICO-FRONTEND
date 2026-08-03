export interface MetaPeriodicaResponse {
  id_meta: number;
  id_kpi: number;
  periodo: string;
  valor_meta: number;
  fecha_creacion: string;
}

export interface CrearMetaPeriodicaRequest {
  id_kpi: number;
  periodo: string;
  valor_meta: number;
}

export type ActualizarMetaPeriodicaRequest = CrearMetaPeriodicaRequest;
