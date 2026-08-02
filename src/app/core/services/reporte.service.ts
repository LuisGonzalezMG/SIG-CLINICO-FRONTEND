import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  GenerarReporteRequest,
  ReporteFiltros,
  ReporteGeneradoResponse,
} from '../models/reporte-generado.model';

const BASE_URL = `${environment.apiUrl}/reportes`;

@Injectable({ providedIn: 'root' })
export class ReporteService {
  constructor(private readonly http: HttpClient) {}

  listar(filtros: ReporteFiltros = {}): Observable<ReporteGeneradoResponse[]> {
    let params = new HttpParams();
    if (filtros.id_plantilla !== undefined) {
      params = params.set('id_plantilla', filtros.id_plantilla);
    }
    if (filtros.id_usuario !== undefined) {
      params = params.set('id_usuario', filtros.id_usuario);
    }

    return this.http
      .get<ApiResponse<ReporteGeneradoResponse[]>>(BASE_URL, { params })
      .pipe(unwrap<ReporteGeneradoResponse[]>());
  }

  obtenerPorId(id: number): Observable<ReporteGeneradoResponse> {
    return this.http
      .get<ApiResponse<ReporteGeneradoResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<ReporteGeneradoResponse>());
  }

  generar(payload: GenerarReporteRequest): Observable<ReporteGeneradoResponse> {
    return this.http
      .post<ApiResponse<ReporteGeneradoResponse>>(BASE_URL, payload)
      .pipe(unwrap<ReporteGeneradoResponse>());
  }
}
