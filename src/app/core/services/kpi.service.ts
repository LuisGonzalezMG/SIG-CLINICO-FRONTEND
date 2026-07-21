import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  ActualizarKPIRequest,
  CrearKPIRequest,
  KPIPermisoRolResponse,
  KPIResponse,
  PermisoRolRequest,
} from '../models/kpi.model';

const BASE_URL = `${environment.apiUrl}/kpis`;

@Injectable({ providedIn: 'root' })
export class KpiService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<KPIResponse[]> {
    return this.http.get<ApiResponse<KPIResponse[]>>(BASE_URL).pipe(unwrap<KPIResponse[]>());
  }

  obtenerPorId(id: number): Observable<KPIResponse> {
    return this.http
      .get<ApiResponse<KPIResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<KPIResponse>());
  }

  crear(payload: CrearKPIRequest): Observable<KPIResponse> {
    return this.http
      .post<ApiResponse<KPIResponse>>(BASE_URL, payload)
      .pipe(unwrap<KPIResponse>());
  }

  actualizar(id: number, payload: ActualizarKPIRequest): Observable<KPIResponse> {
    return this.http
      .put<ApiResponse<KPIResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<KPIResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }

  listarPermisos(idKpi: number): Observable<KPIPermisoRolResponse[]> {
    return this.http
      .get<ApiResponse<KPIPermisoRolResponse[]>>(`${BASE_URL}/${idKpi}/permisos`)
      .pipe(unwrap<KPIPermisoRolResponse[]>());
  }

  guardarPermiso(
    idKpi: number,
    idRol: number,
    payload: PermisoRolRequest,
  ): Observable<void> {
    return this.http.put<void>(`${BASE_URL}/${idKpi}/permisos/${idRol}`, payload);
  }

  eliminarPermiso(idKpi: number, idRol: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${idKpi}/permisos/${idRol}`);
  }
}
