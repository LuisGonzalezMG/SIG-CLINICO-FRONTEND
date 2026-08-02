import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  link: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly navItems: NavItem[] = [
    { label: 'Inicio', icon: '🏠', link: '/dashboard' },
    { label: 'Usuarios', icon: '👥', link: '/usuarios' },
    { label: 'Roles', icon: '🔐', link: '/roles' },
    { label: 'Áreas', icon: '🏢', link: '/areas' },
    { label: 'Categorías KPI', icon: '🏷️', link: '/categorias-kpi' },
    { label: 'Fuentes de Datos', icon: '🗄️', link: '/fuentes-datos' },
    { label: 'KPIs', icon: '📊', link: '/kpis' },
    { label: 'Historial KPI', icon: '📈', link: '/historial-kpi' },
    { label: 'Configuraciones de Alerta', icon: '🔔', link: '/configuraciones-alerta' },
    { label: 'Alertas', icon: '🚨', link: '/alertas' },
    { label: 'Plantillas de Reporte', icon: '🧾', link: '/plantillas-reporte' },
    { label: 'Reportes', icon: '📄', link: '/reportes' },
  ];

  constructor(private readonly auth: AuthService) {}

  get displayName(): string | null {
    const usuario = this.auth.currentUser();
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : null;
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  onLogout(): void {
    this.auth.logout();
  }
}
