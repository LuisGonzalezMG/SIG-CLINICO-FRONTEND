export interface RolResponse {
  id_rol: number;
  nombre_rol: string;
  descripcion: string;
}

export interface CrearRolRequest {
  nombre_rol: string;
  descripcion: string;
}

export type ActualizarRolRequest = CrearRolRequest;

export interface AsignarRolRequest {
  id_rol: number;
}
