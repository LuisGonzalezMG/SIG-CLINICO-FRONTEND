import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Protege pantallas de catálogo puro (Usuarios, Roles, Áreas, Categorías KPI,
 * Fuentes de Datos, Plantillas de Reporte): ningún caso de uso del documento
 * CU-01..CU-11 les da a los otros 3 roles institucionales un motivo para
 * entrar ahí, solo el Administrador del Sistema las administra (CU-04).
 * Es una restricción de UI, no de API: el backend sigue sin bloquear estas
 * lecturas para otros roles.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAdmin()) {
    return true;
  }

  return router.parseUrl('/dashboard');
};
