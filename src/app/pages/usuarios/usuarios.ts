import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AppShell } from '../../shared/app-shell/app-shell';
import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { RolService } from '../../core/services/rol.service';
import { ApiResponse } from '../../core/models/api-response.model';
import { RolResponse } from '../../core/models/rol.model';
import { UsuarioResponse } from '../../core/models/usuario.model';

interface UsuarioForm {
  nombre: string;
  apellido: string;
  correo_electronico: string;
  password: string;
}

const FORM_VACIO: UsuarioForm = {
  nombre: '',
  apellido: '',
  correo_electronico: '',
  password: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-usuarios',
  imports: [AppShell, FormsModule, DatePipe],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios implements OnInit {
  readonly usuarios = signal<UsuarioResponse[]>([]);
  readonly catalogoRoles = signal<RolResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal('');
  readonly saving = signal(false);
  form: UsuarioForm = { ...FORM_VACIO };

  readonly rolesPanelUserId = signal<number | null>(null);
  readonly rolesDeUsuario = signal<RolResponse[]>([]);
  readonly rolesLoading = signal(false);
  rolASignar: number | null = null;

  constructor(
    readonly auth: AuthService,
    private readonly usuarioService: UsuarioService,
    private readonly rolService: RolService,
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.rolService.listar().subscribe({ next: (roles) => this.catalogoRoles.set(roles) });
  }

  cargarUsuarios(): void {
    this.loading.set(true);
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeError(err, 'No se pudieron cargar los usuarios.'));
        this.loading.set(false);
      },
    });
  }

  abrirCrear(): void {
    this.editingId.set(null);
    this.form = { ...FORM_VACIO };
    this.formError.set('');
    this.showForm.set(true);
  }

  abrirEditar(usuario: UsuarioResponse): void {
    this.editingId.set(usuario.id_usuario);
    this.form = {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo_electronico: usuario.correo_electronico,
      password: '',
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  cerrarForm(): void {
    this.showForm.set(false);
  }

  guardar(): void {
    const nombre = this.form.nombre.trim();
    const apellido = this.form.apellido.trim();
    const correo = this.form.correo_electronico.trim();
    const editingId = this.editingId();

    if (nombre.length < 2 || nombre.length > 100) {
      this.formError.set('El nombre debe tener entre 2 y 100 caracteres.');
      return;
    }
    if (apellido.length < 2 || apellido.length > 100) {
      this.formError.set('El apellido debe tener entre 2 y 100 caracteres.');
      return;
    }
    if (!EMAIL_PATTERN.test(correo) || correo.length > 150) {
      this.formError.set('Ingresá un correo electrónico válido.');
      return;
    }
    if (editingId === null && this.form.password.length < 6) {
      this.formError.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.formError.set('');
    this.saving.set(true);

    if (editingId === null) {
      this.usuarioService
        .crear({ nombre, apellido, correo_electronico: correo, password: this.form.password })
        .subscribe({
          next: (usuario) => {
            this.usuarios.update((lista) => [...lista, usuario]);
            this.saving.set(false);
            this.showForm.set(false);
          },
          error: (err: HttpErrorResponse) => this.onErrorGuardar(err),
        });
      return;
    }

    this.usuarioService.actualizar(editingId, { nombre, apellido, correo_electronico: correo }).subscribe({
      next: (usuario) => {
        this.usuarios.update((lista) =>
          lista.map((u) => (u.id_usuario === usuario.id_usuario ? usuario : u)),
        );
        this.saving.set(false);
        this.showForm.set(false);
      },
      error: (err: HttpErrorResponse) => this.onErrorGuardar(err),
    });
  }

  cambiarActivo(usuario: UsuarioResponse): void {
    this.usuarioService.cambiarActivo(usuario.id_usuario, !usuario.activo).subscribe({
      next: (resultado) => {
        this.usuarios.update((lista) =>
          lista.map((u) =>
            u.id_usuario === resultado.id_usuario ? { ...u, activo: resultado.activo } : u,
          ),
        );
      },
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo cambiar el estado.')),
    });
  }

  toggleRolesPanel(usuario: UsuarioResponse): void {
    if (this.rolesPanelUserId() === usuario.id_usuario) {
      this.rolesPanelUserId.set(null);
      return;
    }

    this.rolesPanelUserId.set(usuario.id_usuario);
    this.rolASignar = null;
    this.cargarRolesDeUsuario(usuario.id_usuario);
  }

  private cargarRolesDeUsuario(idUsuario: number): void {
    this.rolesLoading.set(true);
    this.usuarioService.listarRoles(idUsuario).subscribe({
      next: (roles) => {
        this.rolesDeUsuario.set(roles);
        this.rolesLoading.set(false);
      },
      error: () => this.rolesLoading.set(false),
    });
  }

  rolesDisponiblesParaAsignar(): RolResponse[] {
    const asignados = new Set(this.rolesDeUsuario().map((r) => r.id_rol));
    return this.catalogoRoles().filter((r) => !asignados.has(r.id_rol));
  }

  asignarRol(usuario: UsuarioResponse): void {
    if (this.rolASignar === null) {
      return;
    }

    this.usuarioService.asignarRol(usuario.id_usuario, this.rolASignar).subscribe({
      next: () => {
        this.rolASignar = null;
        this.cargarRolesDeUsuario(usuario.id_usuario);
      },
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo asignar el rol.')),
    });
  }

  revocarRol(usuario: UsuarioResponse, rol: RolResponse): void {
    this.usuarioService.revocarRol(usuario.id_usuario, rol.id_rol).subscribe({
      next: () => this.cargarRolesDeUsuario(usuario.id_usuario),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeError(err, 'No se pudo revocar el rol.')),
    });
  }

  private onErrorGuardar(err: HttpErrorResponse): void {
    this.saving.set(false);
    this.formError.set(this.mensajeError(err, 'No se pudo guardar el usuario.'));
  }

  private mensajeError(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ApiResponse<unknown> | undefined;
    return body?.error && err.status !== 400 ? body.error : fallback;
  }
}
