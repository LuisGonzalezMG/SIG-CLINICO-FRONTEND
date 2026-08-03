import { KPIResponse } from './kpi.model';
import { MetaPeriodicaResponse } from './meta-periodica.model';
import { HistorialKPIResponse } from './historial-kpi.model';

export interface ResponsableKpi {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo_electronico: string;
}

export interface KpiFichaResponse {
  kpi: KPIResponse;
  metas: MetaPeriodicaResponse[];
  tendencia: HistorialKPIResponse[];
  responsable: ResponsableKpi | null;
}
