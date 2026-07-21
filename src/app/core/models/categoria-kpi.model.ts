export interface CategoriaKPIResponse {
  id_categoria: number;
  nombre_categoria: string;
  descripcion: string;
}

export interface CrearCategoriaKPIRequest {
  nombre_categoria: string;
  descripcion: string;
}

export type ActualizarCategoriaKPIRequest = CrearCategoriaKPIRequest;
