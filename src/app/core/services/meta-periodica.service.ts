import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  ActualizarMetaPeriodicaRequest,
  CrearMetaPeriodicaRequest,
  MetaPeriodicaResponse,
} from '../models/meta-periodica.model';

const BASE_URL = `${environment.apiUrl}/metas-periodicas`;

@Injectable({ providedIn: 'root' })
export class MetaPeriodicaService {
  constructor(private readonly http: HttpClient) {}

  listar(idKpi?: number): Observable<MetaPeriodicaResponse[]> {
    let params = new HttpParams();
    if (idKpi !== undefined) {
      params = params.set('id_kpi', idKpi);
    }
    return this.http
      .get<ApiResponse<MetaPeriodicaResponse[]>>(BASE_URL, { params })
      .pipe(unwrap<MetaPeriodicaResponse[]>());
  }

  obtenerPorId(id: number): Observable<MetaPeriodicaResponse> {
    return this.http
      .get<ApiResponse<MetaPeriodicaResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<MetaPeriodicaResponse>());
  }

  crear(payload: CrearMetaPeriodicaRequest): Observable<MetaPeriodicaResponse> {
    return this.http
      .post<ApiResponse<MetaPeriodicaResponse>>(BASE_URL, payload)
      .pipe(unwrap<MetaPeriodicaResponse>());
  }

  actualizar(id: number, payload: ActualizarMetaPeriodicaRequest): Observable<MetaPeriodicaResponse> {
    return this.http
      .put<ApiResponse<MetaPeriodicaResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<MetaPeriodicaResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
