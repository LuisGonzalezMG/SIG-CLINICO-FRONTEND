import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  LoginRequest,
  LoginStep1Response,
  VerifyMfaRequest,
  VerifyMfaResponse,
} from '../models/auth.model';
import { RolResponse } from '../models/rol.model';
import { UsuarioResponse } from '../models/usuario.model';
import { unwrap } from '../http/unwrap';
import { ROL_ADMINISTRADOR_SISTEMA } from '../constants/roles.constants';
import { UsuarioService } from './usuario.service';

const TOKEN_KEY = 'sig_token';
const USUARIO_KEY = 'sig_usuario';
const ROLES_KEY = 'sig_roles';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<UsuarioResponse | null>(this.readStored<UsuarioResponse>(USUARIO_KEY));
  readonly roles = signal<RolResponse[]>(this.readStored<RolResponse[]>(ROLES_KEY) ?? []);
  readonly isAdmin = computed(() =>
    this.roles().some((rol) => rol.nombre_rol === ROL_ADMINISTRADOR_SISTEMA),
  );

  constructor(
    private readonly http: HttpClient,
    private readonly usuarioService: UsuarioService,
    private readonly router: Router,
  ) {}

  /** Paso 1: valida correo + contraseña. No otorga sesión todavía. */
  login(correo_electronico: string, password: string): Observable<LoginStep1Response> {
    const body: LoginRequest = { correo_electronico, password };

    return this.http
      .post<ApiResponse<LoginStep1Response>>(`${environment.apiUrl}/auth/login`, body)
      .pipe(unwrap<LoginStep1Response>());
  }

  /** Paso 2: valida el código TOTP y recién ahí abre la sesión. */
  verifyMfa(preAuthToken: string, codigo: string): Observable<UsuarioResponse> {
    const body: VerifyMfaRequest = { pre_auth_token: preAuthToken, codigo };

    return this.http
      .post<ApiResponse<VerifyMfaResponse>>(`${environment.apiUrl}/auth/login/verify-mfa`, body)
      .pipe(
        unwrap<VerifyMfaResponse>(),
        tap((result) => {
          localStorage.setItem(TOKEN_KEY, result.token);
          this.setCurrentUser(result.usuario);
        }),
        switchMap((result) =>
          this.usuarioService.listarRoles(result.usuario.id_usuario).pipe(
            // si falla la carga de roles, no tirar abajo el login: se queda sin permisos de Admin (fail-safe)
            catchError(() => of<RolResponse[]>([])),
            tap((roles) => this.setRoles(roles)),
            map(() => result.usuario),
          ),
        ),
      );
  }

  logout(): void {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe({
      next: () => this.forceLogout(),
      error: () => this.forceLogout(),
    });
  }

  forceLogout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    localStorage.removeItem(ROLES_KEY);
    this.currentUser.set(null);
    this.roles.set([]);
    this.router.navigateByUrl('/login');
  }

  setCurrentUser(usuario: UsuarioResponse): void {
    localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
    this.currentUser.set(usuario);
  }

  setRoles(roles: RolResponse[]): void {
    localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
    this.roles.set(roles);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  private readStored<T>(key: string): T | null {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }
}
