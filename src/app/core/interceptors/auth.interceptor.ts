import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  // cubre tanto /auth/login (paso 1) como /auth/login/verify-mfa (paso 2):
  // ninguno de los dos usa el header Authorization, el pre_auth_token va en el body
  const isLoginRequest = req.url.includes('/auth/login');

  const token = auth.getToken();
  const authReq = token && !isLoginRequest
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isLoginRequest) {
        auth.forceLogout();
      }
      return throwError(() => error);
    }),
  );
};
