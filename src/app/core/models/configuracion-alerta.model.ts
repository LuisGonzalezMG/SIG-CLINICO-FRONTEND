export type TipoUmbral = 'SUPERIOR' | 'INFERIOR' | 'VARIACION_PORCENTUAL';

export const TIPOS_UMBRAL: TipoUmbral[] = ['SUPERIOR', 'INFERIOR', 'VARIACION_PORCENTUAL'];

export interface ConfiguracionAlertaResponse {
  id_config_alerta: number;
  id_kpi: number;
  tipo_umbral: TipoUmbral;
  valor_umbral: number;
  activo: boolean;
}

export interface CrearConfiguracionAlertaRequest {
  id_kpi: number;
  tipo_umbral: TipoUmbral;
  valor_umbral: number;
  activo: boolean;
}

export type ActualizarConfiguracionAlertaRequest = CrearConfiguracionAlertaRequest;
