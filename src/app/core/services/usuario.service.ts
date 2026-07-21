import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { RolResponse, AsignarRolRequest } from '../models/rol.model';
import { AlertaSuscripcionResponse } from '../models/alerta-suscripcion.model';
import {
  ActivoRequest,
  ActivoResponse,
  ActualizarUsuarioRequest,
  CrearUsuarioRequest,
  UsuarioResponse,
} from '../models/usuario.model';

const BASE_URL = `${environment.apiUrl}/usuarios`;

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  constructor(private readonly http: HttpClient) {}

  me(): Observable<UsuarioResponse> {
    return this.http
      .get<ApiResponse<UsuarioResponse>>(`${BASE_URL}/me`)
      .pipe(unwrap<UsuarioResponse>());
  }

  crear(payload: CrearUsuarioRequest): Observable<UsuarioResponse> {
    return this.http
      .post<ApiResponse<UsuarioResponse>>(BASE_URL, payload)
      .pipe(unwrap<UsuarioResponse>());
  }

  listar(): Observable<UsuarioResponse[]> {
    return this.http
      .get<ApiResponse<UsuarioResponse[]>>(BASE_URL)
      .pipe(unwrap<UsuarioResponse[]>());
  }

  obtenerPorId(id: number): Observable<UsuarioResponse> {
    return this.http
      .get<ApiResponse<UsuarioResponse>>(`${BASE_URL}/${id}`)
      .pipe(unwrap<UsuarioResponse>());
  }

  actualizar(id: number, payload: ActualizarUsuarioRequest): Observable<UsuarioResponse> {
    return this.http
      .put<ApiResponse<UsuarioResponse>>(`${BASE_URL}/${id}`, payload)
      .pipe(unwrap<UsuarioResponse>());
  }

  cambiarActivo(id: number, activo: boolean): Observable<ActivoResponse> {
    const payload: ActivoRequest = { activo };
    return this.http
      .patch<ApiResponse<ActivoResponse>>(`${BASE_URL}/${id}/activo`, payload)
      .pipe(unwrap<ActivoResponse>());
  }

  listarRoles(id: number): Observable<RolResponse[]> {
    return this.http
      .get<ApiResponse<RolResponse[]>>(`${BASE_URL}/${id}/roles`)
      .pipe(unwrap<RolResponse[]>());
  }

  asignarRol(id: number, idRol: number): Observable<void> {
    const payload: AsignarRolRequest = { id_rol: idRol };
    return this.http.post<void>(`${BASE_URL}/${id}/roles`, payload);
  }

  revocarRol(id: number, idRol: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/${id}/roles/${idRol}`);
  }

  misSuscripciones(): Observable<AlertaSuscripcionResponse[]> {
    return this.http
      .get<ApiResponse<AlertaSuscripcionResponse[]>>(`${BASE_URL}/me/suscripciones-alerta`)
      .pipe(unwrap<AlertaSuscripcionResponse[]>());
  }
}
