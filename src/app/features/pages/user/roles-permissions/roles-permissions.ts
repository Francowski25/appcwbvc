import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../../../api/api';
import { apiErrorMessage } from '../../../../api/api-error';
import { userGetall } from '../../../../api/functions';

@Component({
  selector: 'app-roles-permisos',
  imports: [SectionHeading, RouterLink],
  templateUrl: './roles-permissions.html',
  styleUrl: './roles-permissions.css',
})
export class RolesPermissions {
  private readonly api = inject(Api);

  readonly profiles = [
    { id: 'administrador', name: 'Administrador' },
    { id: 'vendedor', name: 'Vendedor' },
    { id: 'quimico', name: 'Químico farmacéutico' },
  ];
  readonly permissions = [
    { name: 'Consultar catálogo y stock', roles: ['administrador', 'vendedor', 'quimico'] },
    { name: 'Gestionar usuarios, catálogos, compras y movimientos', roles: ['administrador'] },
    { name: 'Consultar reportes y notificaciones', roles: ['administrador'] },
    { name: 'Registrar ventas y gestionar clientes', roles: ['administrador', 'vendedor'] },
    { name: 'Consultar todas las ventas', roles: ['administrador'] },
    { name: 'Consultar las ventas propias', roles: ['administrador', 'vendedor'] },
    { name: 'Editar el perfil propio', roles: ['administrador', 'vendedor', 'quimico'] },
  ];
  readonly counts = signal<Partial<Record<string, number>>>({});
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const response = await this.api.invoke$Response(userGetall);
      const data = typeof response.body === 'string' ? JSON.parse(response.body) : response.body;
      if (data?.type !== 'success' || !Array.isArray(data.listUsers)) {
        this.error.set(data?.listMessage?.[0] ?? 'No se pudo cargar el personal.');
        return;
      }
      const counts: Record<string, number> = {};
      for (const user of data.listUsers) {
        if (typeof user.role === 'string') {
          const role = user.role.toLowerCase();
          counts[role] = (counts[role] ?? 0) + 1;
        }
      }
      this.counts.set(counts);
    } catch (error: unknown) {
      this.error.set(apiErrorMessage(error, 'No se pudo cargar el personal.'));
    } finally {
      this.loading.set(false);
    }
  }
}
