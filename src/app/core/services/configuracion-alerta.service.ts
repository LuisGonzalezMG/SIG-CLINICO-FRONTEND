import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { AlertaSuscripcionResponse } from '../models/alerta-suscripcion.model';
import {
  ActualizarConfiguracionAlertaRequest,
  ConfiguracionAlertaResponse,
  CrearConfiguracionAlertaRequest,
} from '../models/configuracion-alerta.model';

const BASE_URL = `${environment.apiUrl}/configuraciones-alerta`;

@Injectable({ providedIn: 'root' })
export class ConfiguracionAlertaService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<ConfiguracionAlertaResponse[]> {
    return this.http
      .get<ApiResponse<ConfiguracionAlertaResponse[]>>(BASE_URL)
      .pipe(unwrap<ConfiguracionAlertaResponse[]>());
  }

  obtenerPorId(id: number): Observable<ConfiguracionAlertaResponse> {
    return this.http
      .get<ApiResponse<ConfiguracionAlertaResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<ConfiguracionAlertaResponse>());
  }

  crear(payload: CrearConfiguracionAlertaRequest): Observable<ConfiguracionAlertaResponse> {
    return this.http
      .post<ApiResponse<ConfiguracionAlertaResponse>>(BASE_URL, payload)
      .pipe(unwrap<ConfiguracionAlertaResponse>());
  }

  actualizar(
    id: number,
    payload: ActualizarConfiguracionAlertaRequest,
  ): Observable<ConfiguracionAlertaResponse> {
    return this.http
      .put<ApiResponse<ConfiguracionAlertaResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<ConfiguracionAlertaResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }

  suscribirme(id: number): Observable<AlertaSuscripcionResponse> {
    return this.http
      .post<ApiResponse<AlertaSuscripcionResponse>>(`${BASE_URL}/${id}/suscripciones`, {})
      .pipe(unwrap<AlertaSuscripcionResponse>());
  }

  desuscribirme(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}/suscripciones`);
  }

  listarSuscriptores(id: number): Observable<AlertaSuscripcionResponse[]> {
    return this.http
      .get<ApiResponse<AlertaSuscripcionResponse[]>>(`${BASE_URL}/${id}/suscripciones`)
      .pipe(unwrap<AlertaSuscripcionResponse[]>());
  }
}
