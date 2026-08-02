import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  ActualizarPlantillaReporteRequest,
  CrearPlantillaReporteRequest,
  PlantillaReporteResponse,
} from '../models/plantilla-reporte.model';

const BASE_URL = `${environment.apiUrl}/plantillas-reporte`;

@Injectable({ providedIn: 'root' })
export class PlantillaReporteService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<PlantillaReporteResponse[]> {
    return this.http
      .get<ApiResponse<PlantillaReporteResponse[]>>(BASE_URL)
      .pipe(unwrap<PlantillaReporteResponse[]>());
  }

  obtenerPorId(id: number): Observable<PlantillaReporteResponse> {
    return this.http
      .get<ApiResponse<PlantillaReporteResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<PlantillaReporteResponse>());
  }

  crear(payload: CrearPlantillaReporteRequest): Observable<PlantillaReporteResponse> {
    return this.http
      .post<ApiResponse<PlantillaReporteResponse>>(BASE_URL, payload)
      .pipe(unwrap<PlantillaReporteResponse>());
  }

  actualizar(
    id: number,
    payload: ActualizarPlantillaReporteRequest,
  ): Observable<PlantillaReporteResponse> {
    return this.http
      .put<ApiResponse<PlantillaReporteResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<PlantillaReporteResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
