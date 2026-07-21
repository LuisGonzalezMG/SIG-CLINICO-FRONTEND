export type FrecuenciaCalculo = 'DIARIA' | 'SEMANAL' | 'MENSUAL' | 'TRIMESTRAL';

export const FRECUENCIAS_CALCULO: FrecuenciaCalculo[] = [
  'DIARIA',
  'SEMANAL',
  'MENSUAL',
  'TRIMESTRAL',
];

export interface KPIResponse {
  id_kpi: number;
  id_area: number;
  id_categoria: number;
  id_fuente: number;
  nombre_kpi: string;
  descripcion: string;
  formula_calculo: string;
  unidad_medida: string;
  frecuencia_calculo: FrecuenciaCalculo;
  activo: boolean;
  fecha_creacion: string;
}

export interface CrearKPIRequest {
  id_area: number;
  id_categoria: number;
  id_fuente: number;
  nombre_kpi: string;
  descripcion: string;
  formula_calculo: string;
  unidad_medida: string;
  frecuencia_calculo: FrecuenciaCalculo;
  activo: boolean;
}

export type ActualizarKPIRequest = CrearKPIRequest;

export interface KPIPermisoRolResponse {
  id_kpi: number;
  id_rol: number;
  puede_ver: boolean;
  puede_exportar: boolean;
}

export interface PermisoRolRequest {
  puede_ver: boolean;
  puede_exportar: boolean;
}
