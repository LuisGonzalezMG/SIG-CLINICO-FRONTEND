export interface AreaResponse {
  id_area: number;
  id_responsable: number;
  nombre_area: string;
  descripcion: string;
  activo: boolean;
}

export interface CrearAreaRequest {
  id_responsable: number;
  nombre_area: string;
  descripcion: string;
  activo: boolean;
}

export type ActualizarAreaRequest = CrearAreaRequest;
