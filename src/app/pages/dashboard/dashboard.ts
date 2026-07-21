import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { UsuarioResponse } from '../../core/models/usuario.model';

@Component({
  selector: 'app-dashboard',
  imports: [AppShell, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  readonly usuario = signal<UsuarioResponse | null>(null);

  constructor(
    private readonly auth: AuthService,
    private readonly usuarioService: UsuarioService,
  ) {}

  ngOnInit(): void {
    this.usuario.set(this.auth.currentUser());

    this.usuarioService.me().subscribe({
      next: (usuario) => {
        this.auth.setCurrentUser(usuario);
        this.usuario.set(usuario);
        this.usuarioService.listarRoles(usuario.id_usuario).subscribe({
          next: (roles) => this.auth.setRoles(roles),
        });
      },
    });
  }
}
