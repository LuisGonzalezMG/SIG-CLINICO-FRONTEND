import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  CrearHistorialKPIRequest,
  GenerarSinteticoRequest,
  HistorialKPIFiltros,
  HistorialKPIResponse,
} from '../models/historial-kpi.model';

const BASE_URL = `${environment.apiUrl}/historial-kpi`;

@Injectable({ providedIn: 'root' })
export class HistorialKpiService {
  constructor(private readonly http: HttpClient) {}

  listar(filtros: HistorialKPIFiltros = {}): Observable<HistorialKPIResponse[]> {
    let params = new HttpParams();
    if (filtros.id_kpi !== undefined) {
      params = params.set('id_kpi', filtros.id_kpi);
    }
    if (filtros.desde) {
      params = params.set('desde', filtros.desde);
    }
    if (filtros.hasta) {
      params = params.set('hasta', filtros.hasta);
    }

    return this.http
      .get<ApiResponse<HistorialKPIResponse[]>>(BASE_URL, { params })
      .pipe(unwrap<HistorialKPIResponse[]>());
  }

  obtenerPorId(id: number): Observable<HistorialKPIResponse> {
    return this.http
      .get<ApiResponse<HistorialKPIResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<HistorialKPIResponse>());
  }

  crear(payload: CrearHistorialKPIRequest): Observable<HistorialKPIResponse> {
    return this.http
      .post<ApiResponse<HistorialKPIResponse>>(BASE_URL, payload)
      .pipe(unwrap<HistorialKPIResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }

  generarSintetico(payload: GenerarSinteticoRequest): Observable<HistorialKPIResponse[]> {
    return this.http
      .post<ApiResponse<HistorialKPIResponse[]>>(`${BASE_URL}/generar-sintetico`, payload)
      .pipe(unwrap<HistorialKPIResponse[]>());
  }
}
