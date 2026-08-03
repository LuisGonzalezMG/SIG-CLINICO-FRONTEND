export interface PreferenciasDashboardResponse {
  id_usuario: number;
  preferencias_json: string;
  fecha_actualizacion: string;
}

export interface GuardarPreferenciasDashboardRequest {
  preferencias_json: string;
}

/** Forma que el frontend elige para el blob opaco `preferencias_json`. */
export interface PreferenciasDashboard {
  ocultos: number[];
  favoritos: number[];
  orden: number[];
}

export const PREFERENCIAS_VACIAS: PreferenciasDashboard = {
  ocultos: [],
  favoritos: [],
  orden: [],
};
