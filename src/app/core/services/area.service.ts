import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { ActualizarAreaRequest, AreaResponse, CrearAreaRequest } from '../models/area.model';

const BASE_URL = `${environment.apiUrl}/areas`;

@Injectable({ providedIn: 'root' })
export class AreaService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<AreaResponse[]> {
    return this.http.get<ApiResponse<AreaResponse[]>>(BASE_URL).pipe(unwrap<AreaResponse[]>());
  }

  obtenerPorId(id: number): Observable<AreaResponse> {
    return this.http
      .get<ApiResponse<AreaResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<AreaResponse>());
  }

  crear(payload: CrearAreaRequest): Observable<AreaResponse> {
    return this.http
      .post<ApiResponse<AreaResponse>>(BASE_URL, payload)
      .pipe(unwrap<AreaResponse>());
  }

  actualizar(id: number, payload: ActualizarAreaRequest): Observable<AreaResponse> {
    return this.http
      .put<ApiResponse<AreaResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<AreaResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
