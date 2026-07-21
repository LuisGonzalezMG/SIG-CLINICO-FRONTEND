import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import {
  ActualizarFuenteDatosRequest,
  CrearFuenteDatosRequest,
  FuenteDatosResponse,
} from '../models/fuente-datos.model';

const BASE_URL = `${environment.apiUrl}/fuentes-datos`;

@Injectable({ providedIn: 'root' })
export class FuenteDatosService {
  constructor(private readonly http: HttpClient) {}

  listar(): Observable<FuenteDatosResponse[]> {
    return this.http
      .get<ApiResponse<FuenteDatosResponse[]>>(BASE_URL)
      .pipe(unwrap<FuenteDatosResponse[]>());
  }

  obtenerPorId(id: number): Observable<FuenteDatosResponse> {
    return this.http
      .get<ApiResponse<FuenteDatosResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<FuenteDatosResponse>());
  }

  crear(payload: CrearFuenteDatosRequest): Observable<FuenteDatosResponse> {
    return this.http
      .post<ApiResponse<FuenteDatosResponse>>(BASE_URL, payload)
      .pipe(unwrap<FuenteDatosResponse>());
  }

  actualizar(id: number, payload: ActualizarFuenteDatosRequest): Observable<FuenteDatosResponse> {
    return this.http
      .put<ApiResponse<FuenteDatosResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<FuenteDatosResponse>());
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}`);
  }
}
