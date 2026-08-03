import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { RolResponse, AsignarRolRequest } from '../models/rol.model';
import { AlertaSuscripcionResponse } from '../models/alerta-suscripcion.model';
import { PreferenciasDashboardResponse } from '../models/preferencias-dashboard.model';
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

  /** null si el usuario nunca guardó preferencias todavía: el 404 es el estado normal, no un error. */
  obtenerPreferenciasDashboard(): Observable<PreferenciasDashboardResponse | null> {
    return this.http
      .get<ApiResponse<PreferenciasDashboardResponse>>(`${BASE_URL}/me/preferencias-dashboard`)
      .pipe(
        unwrap<PreferenciasDashboardResponse>(),
        catchError((err: HttpErrorResponse) => (err.status === 404 ? of(null) : throwError(() => err))),
      );
  }

  guardarPreferenciasDashboard(preferenciasJson: string): Observable<PreferenciasDashboardResponse> {
    return this.http
      .put<ApiResponse<PreferenciasDashboardResponse>>(`${BASE_URL}/me/preferencias-dashboard`, {
        preferencias_json: preferenciasJson,
      })
      .pipe(unwrap<PreferenciasDashboardResponse>());
  }
}
