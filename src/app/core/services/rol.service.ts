import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { ActualizarRolRequest, CrearRolRequest, RolResponse } from '../models/rol.model';

const BASE_URL = `${environment.apiUrl}/roles`;

@Injectable({ providedIn: 'root' })
export class RolService {
  constructor(private readonly http: HttpClient) {}

  crear(payload: CrearRolRequest): Observable<RolResponse> {
    return this.http
      .post<ApiResponse<RolResponse>>(BASE_URL, payload)
      .pipe(unwrap<RolResponse>());
  }

  listar(): Observable<RolResponse[]> {
    return this.http
      .get<ApiResponse<RolResponse[]>>(BASE_URL)
      .pipe(unwrap<RolResponse[]>());
  }

  obtenerPorId(id: number): Observable<RolResponse> {
    return this.http
      .get<ApiResponse<RolResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<RolResponse>());
  }

  actualizar(id: number, payload: ActualizarRolRequest): Observable<RolResponse> {
    return this.http
      .put<ApiResponse<RolResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<RolResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
