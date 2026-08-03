import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LayoutService } from '../../core/services/layout.service';

interface NavItem {
  label: string;
  icon: string;
  link: string;
  /** Solo Administrador del Sistema: catálogos puros sin caso de uso para los demás roles. */
  adminOnly?: boolean;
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
    { label: 'Usuarios', icon: '👥', link: '/usuarios', adminOnly: true },
    { label: 'Roles', icon: '🔐', link: '/roles', adminOnly: true },
    { label: 'Áreas', icon: '🏢', link: '/areas', adminOnly: true },
    { label: 'Categorías KPI', icon: '🏷️', link: '/categorias-kpi', adminOnly: true },
    { label: 'Fuentes de Datos', icon: '🗄️', link: '/fuentes-datos', adminOnly: true },
    { label: 'KPIs', icon: '📊', link: '/kpis' },
    { label: 'Historial KPI', icon: '📈', link: '/historial-kpi' },
    { label: 'Configuraciones de Alerta', icon: '🔔', link: '/configuraciones-alerta' },
    { label: 'Alertas', icon: '🚨', link: '/alertas' },
    { label: 'Plantillas de Reporte', icon: '🧾', link: '/plantillas-reporte', adminOnly: true },
    { label: 'Reportes', icon: '📄', link: '/reportes' },
  ];

  constructor(
    private readonly auth: AuthService,
    readonly layout: LayoutService,
  ) {}

  get displayName(): string | null {
    const usuario = this.auth.currentUser();
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : null;
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  itemVisible(item: NavItem): boolean {
    return !item.adminOnly || this.isAdmin;
  }

  onLogout(): void {
    this.auth.logout();
  }

  closeOnMobile(): void {
    this.layout.closeSidebar();
  }
}
