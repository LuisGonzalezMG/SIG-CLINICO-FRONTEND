export interface FuenteDatosResponse {
  id_fuente: number;
  nombre_fuente: string;
  tipo_fuente: string;
  descripcion: string;
  activo: boolean;
}

export interface CrearFuenteDatosRequest {
  nombre_fuente: string;
  tipo_fuente: string;
  descripcion: string;
  activo: boolean;
}

export type ActualizarFuenteDatosRequest = CrearFuenteDatosRequest;
