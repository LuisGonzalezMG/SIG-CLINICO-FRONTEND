import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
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
import { KpiFichaResponse } from '../models/kpi-ficha.model';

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

  obtenerFicha(id: number, ultimos = 12): Observable<KpiFichaResponse> {
    const params = new HttpParams().set('ultimos', ultimos);
    return this.http
      .get<ApiResponse<KpiFichaResponse>>(`${BASE_URL}/${id}/ficha`, { params })
      .pipe(unwrap<KpiFichaResponse>());
  }

  /**
   * A diferencia del resto de la API, esta respuesta es el archivo CSV crudo
   * (no {success,data}) y requiere permiso puede_exportar, distinto de puede_ver.
   */
  exportarHistorialCsv(id: number, desde?: string, hasta?: string): Observable<HttpResponse<Blob>> {
    let params = new HttpParams();
    if (desde) {
      params = params.set('desde', desde);
    }
    if (hasta) {
      params = params.set('hasta', hasta);
    }
    return this.http.get(`${BASE_URL}/${id}/exportar-historial`, {
      params,
      responseType: 'blob',
      observe: 'response',
    });
  }
}
