export type FormatoSalida = 'PDF' | 'EXCEL' | 'AMBOS';

export const FORMATOS_SALIDA: FormatoSalida[] = ['PDF', 'EXCEL', 'AMBOS'];

export interface PlantillaReporteResponse {
  id_plantilla: number;
  id_rol_objetivo: number;
  nombre_plantilla: string;
  descripcion: string;
  estructura_json: string;
  formato_salida: FormatoSalida;
  activo: boolean;
}

export interface CrearPlantillaReporteRequest {
  id_rol_objetivo: number;
  nombre_plantilla: string;
  descripcion: string;
  estructura_json?: string;
  formato_salida: FormatoSalida;
  activo: boolean;
}

export type ActualizarPlantillaReporteRequest = CrearPlantillaReporteRequest;
