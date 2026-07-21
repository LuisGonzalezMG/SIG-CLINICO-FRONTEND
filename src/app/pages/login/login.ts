import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { toDataURL } from 'qrcode';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { extraerSecretoOtpauth } from '../../core/utils/otpauth.util';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODIGO_PATTERN = /^\d{6}$/;

type LoginStep = 'credenciales' | 'mfa';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  readonly step = signal<LoginStep>('credenciales');
  readonly error = signal('');
  readonly loading = signal(false);

  /** Setup pendiente: solo viene en la respuesta si el usuario no confirmó su MFA todavía. */
  readonly qrDataUrl = signal<string | null>(null);
  readonly secreto = signal<string | null>(null);

  correoElectronico = '';
  password = '';
  codigo = '';

  private preAuthToken = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  onSubmitCredenciales(): void {
    const correo = this.correoElectronico.trim();

    if (!EMAIL_PATTERN.test(correo)) {
      this.error.set('Ingresá un correo electrónico válido.');
      return;
    }

    if (!this.password) {
      this.error.set('Ingresá tu contraseña.');
      return;
    }

    this.error.set('');
    this.loading.set(true);

    this.auth.login(correo, this.password).subscribe({
      next: (result) => {
        this.preAuthToken = result.pre_auth_token;

        // el backend regenera este secreto en cada llamada al paso 1: nunca reusar uno viejo
        if (result.mfa_otpauth_url) {
          this.secreto.set(extraerSecretoOtpauth(result.mfa_otpauth_url));
          toDataURL(result.mfa_otpauth_url, { width: 220 }).then((qr) => this.qrDataUrl.set(qr));
        } else {
          this.qrDataUrl.set(null);
          this.secreto.set(null);
        }

        this.loading.set(false);
        this.step.set('mfa');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.mensajeError(err, 'No se pudo iniciar sesión. Revisá tus datos.'));
      },
    });
  }

  onSubmitMfa(): void {
    const codigo = this.codigo.trim();

    if (!CODIGO_PATTERN.test(codigo)) {
      this.error.set('El código debe tener 6 dígitos.');
      return;
    }

    this.error.set('');
    this.loading.set(true);

    this.auth.verifyMfa(this.preAuthToken, codigo).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/dashboard');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(
          this.mensajeError(err, 'Código inválido o vencido. Volvé a intentar el inicio de sesión.'),
        );
      },
    });
  }

  volverACredenciales(): void {
    this.step.set('credenciales');
    this.codigo = '';
    this.preAuthToken = '';
    this.qrDataUrl.set(null);
    this.secreto.set(null);
    this.error.set('');
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
