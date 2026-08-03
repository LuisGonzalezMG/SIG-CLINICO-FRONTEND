export type Semaforo = 'CRITICO' | 'VIGILADO' | 'SIN_ALERTAS_CONFIGURADAS';

export interface DashboardKpiResponse {
  id_kpi: number;
  nombre_kpi: string;
  id_area: number;
  nombre_area: string;
  id_categoria: number;
  nombre_categoria: string;
  unidad_medida: string;
  ultimo_valor: number | null;
  fecha_ultimo_valor: string | null;
  valor_meta_vigente: number | null;
  semaforo: Semaforo;
}
