import { UsuarioResponse } from './usuario.model';

export interface LoginRequest {
  correo_electronico: string;
  password: string;
}

export interface LoginStep1Response {
  requiere_mfa: boolean;
  pre_auth_token: string;
  /** Solo viene si el usuario todavía no confirmó su MFA. Se regenera en cada llamada: nunca cachear. */
  mfa_otpauth_url?: string;
}

export interface VerifyMfaRequest {
  pre_auth_token: string;
  codigo: string;
}

export interface VerifyMfaResponse {
  token: string;
  usuario: UsuarioResponse;
}
