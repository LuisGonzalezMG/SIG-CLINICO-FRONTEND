import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  ActualizarCategoriaKPIRequest,
  CategoriaKPIResponse,
  CrearCategoriaKPIRequest,
} from '../models/categoria-kpi.model';

const BASE_URL = `${environment.apiUrl}/categorias-kpi`;

@Injectable({ providedIn: 'root' })
export class CategoriaKpiService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<CategoriaKPIResponse[]> {
    return this.http
      .get<ApiResponse<CategoriaKPIResponse[]>>(BASE_URL)
      .pipe(unwrap<CategoriaKPIResponse[]>());
  }

  obtenerPorId(id: number): Observable<CategoriaKPIResponse> {
    return this.http
      .get<ApiResponse<CategoriaKPIResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<CategoriaKPIResponse>());
  }

  crear(payload: CrearCategoriaKPIRequest): Observable<CategoriaKPIResponse> {
    return this.http
      .post<ApiResponse<CategoriaKPIResponse>>(BASE_URL, payload)
      .pipe(unwrap<CategoriaKPIResponse>());
  }

  actualizar(id: number, payload: ActualizarCategoriaKPIRequest): Observable<CategoriaKPIResponse> {
    return this.http
      .put<ApiResponse<CategoriaKPIResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<CategoriaKPIResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
