export interface UsuarioResponse {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo_electronico: string;
  activo: boolean;
  fecha_creacion: string;
  ultimo_acceso: string | null;
}

export interface CrearUsuarioRequest {
  nombre: string;
  apellido: string;
  correo_electronico: string;
  password: string;
}

export interface ActualizarUsuarioRequest {
  nombre: string;
  apellido: string;
  correo_electronico: string;
}

export interface ActivoRequest {
  activo: boolean;
}

export interface ActivoResponse {
  id_usuario: number;
  activo: boolean;
}
