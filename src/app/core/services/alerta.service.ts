import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  AlertaFiltros,
  AlertaGeneradaResponse,
  ReconocerAlertaRequest,
} from '../models/alerta-generada.model';

const BASE_URL = `${environment.apiUrl}/alertas`;

@Injectable({ providedIn: 'root' })
export class AlertaService {
  constructor(private readonly http: HttpClient) {}

  listar(filtros: AlertaFiltros = {}): Observable<AlertaGeneradaResponse[]> {
    let params = new HttpParams();
    if (filtros.config_alerta_id !== undefined) {
      params = params.set('config_alerta_id', filtros.config_alerta_id);
    }
    if (filtros.reconocida !== undefined) {
      params = params.set('reconocida', String(filtros.reconocida));
    }
    if (filtros.mias !== undefined) {
      params = params.set('mias', String(filtros.mias));
    }

    return this.http
      .get<ApiResponse<AlertaGeneradaResponse[]>>(BASE_URL, { params })
      .pipe(unwrap<AlertaGeneradaResponse[]>());
  }

  obtenerPorId(id: number): Observable<AlertaGeneradaResponse> {
    return this.http
      .get<ApiResponse<AlertaGeneradaResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<AlertaGeneradaResponse>());
  }

  reconocer(id: number, nota?: string): Observable<AlertaGeneradaResponse> {
    const payload: ReconocerAlertaRequest = nota ? { nota } : {};
    return this.http
      .patch<ApiResponse<AlertaGeneradaResponse>>(`${BASE_URL}/${id}/reconocer`, payload)
      .pipe(unwrap<AlertaGeneradaResponse>());
  }

  evaluar(): Observable<AlertaGeneradaResponse[]> {
    return this.http
      .post<ApiResponse<AlertaGeneradaResponse[]>>(`${BASE_URL}/evaluar`, {})
      .pipe(unwrap<AlertaGeneradaResponse[]>());
  }
}
