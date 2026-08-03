import { Injectable, signal } from '@angular/core';

/** Estado de UI del layout (sidebar en modo drawer para pantallas chicas). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((abierto) => !abierto);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
