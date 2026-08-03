import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Usuarios } from './pages/usuarios/usuarios';
import { Roles } from './pages/roles/roles';
import { Areas } from './pages/areas/areas';
import { CategoriasKpi } from './pages/categorias-kpi/categorias-kpi';
import { FuentesDatos } from './pages/fuentes-datos/fuentes-datos';
import { Kpis } from './pages/kpis/kpis';
import { KpiFicha } from './pages/kpi-ficha/kpi-ficha';
import { HistorialKpi } from './pages/historial-kpi/historial-kpi';
import { ConfiguracionesAlerta } from './pages/configuraciones-alerta/configuraciones-alerta';
import { Alertas } from './pages/alertas/alertas';
import { PlantillasReporte } from './pages/plantillas-reporte/plantillas-reporte';
import { Reportes } from './pages/reportes/reportes';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'usuarios', component: Usuarios, canActivate: [authGuard, adminGuard] },
  { path: 'roles', component: Roles, canActivate: [authGuard, adminGuard] },
  { path: 'areas', component: Areas, canActivate: [authGuard, adminGuard] },
  { path: 'categorias-kpi', component: CategoriasKpi, canActivate: [authGuard, adminGuard] },
  { path: 'fuentes-datos', component: FuentesDatos, canActivate: [authGuard, adminGuard] },
  { path: 'kpis', component: Kpis, canActivate: [authGuard] },
  { path: 'kpis/:id', component: KpiFicha, canActivate: [authGuard] },
  { path: 'historial-kpi', component: HistorialKpi, canActivate: [authGuard] },
  { path: 'configuraciones-alerta', component: ConfiguracionesAlerta, canActivate: [authGuard] },
  { path: 'alertas', component: Alertas, canActivate: [authGuard] },
  { path: 'plantillas-reporte', component: PlantillasReporte, canActivate: [authGuard, adminGuard] },
  { path: 'reportes', component: Reportes, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' },
];
