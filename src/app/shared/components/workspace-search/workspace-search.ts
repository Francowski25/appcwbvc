import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeRole } from '../../../core/guard/role.guard';

const admin = [
  ['Resumen', 'dashboard'],
  ['Productos', 'productos/lista'],
  ['Categorías', 'categoria'],
  ['Laboratorios', 'laboratorio'],
  ['Personal', 'usuarios/lista'],
  ['Roles y permisos', 'usuarios/roles-permisos'],
  ['Existencias', 'inventory/current-stock'],
  ['Lotes', 'inventory/lots'],
  ['Movimientos', 'inventory/movements'],
  ['Almacén', 'almacen'],
  ['Alertas', 'alertas'],
  ['Compras', 'purchases/historial'],
  ['Proveedores', 'purchases/proveedor'],
  ['Nueva venta', 'ventas/nueva'],
  ['Historial de ventas', 'ventas/historial'],
  ['Clientes', 'clientes'],
  ['Reporte de ventas', 'reports/sales'],
  ['Reporte de compras', 'reports/purchases'],
  ['Reporte de inventario', 'reports/inventory'],
  ['Reporte de clientes', 'reports/customers'],
  ['Notificaciones', 'notificaciones'],
  ['Mi perfil', 'profile'],
  ['Ayuda', 'ayuda'],
];
const pharmacy = [
  ['Existencias', 'inventory/current-stock'],
  ['Mi perfil', 'profile'],
  ['Ayuda', 'help'],
];
const seller = [
  ['Mi jornada', 'dashboard'],
  ['Nueva venta', 'sales/new'],
  ['Historial de ventas', 'sales/history'],
  ['Clientes', 'customers'],
  ...pharmacy,
];
const normalize = (s: string) =>
  s
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

@Component({
  selector: 'app-workspace-search',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <nav class="trail" aria-label="Ubicación">
      {{ area() }} <span aria-hidden="true">/</span> <strong>{{ current() }}</strong>
    </nav>
    <div class="search" (focusout)="leave($event)" (keydown.escape)="query.set('')">
      <input
        #field
        type="search"
        aria-label="Buscar pantalla"
        placeholder="Buscar pantalla"
        [value]="query()"
        (input)="query.set(field.value)"
        (keydown.enter)="openFirst($event)"
      />
      @if (query().trim()) {
        <ul>
          @for (link of results(); track link[1]) {
            <li>
              <a [routerLink]="prefix() + link[1]" (click)="query.set('')">{{ link[0] }}</a>
            </li>
          } @empty {
            <li class="empty">Sin coincidencias</li>
          }
        </ul>
      }
    </div>
    <details #menu class="account">
      <summary>Mi cuenta</summary>
      <ul>
        <li><a [routerLink]="prefix() + 'profile'" (click)="menu.open = false">Mi perfil</a></li>
        <li><button (click)="logout()">Cerrar sesión</button></li>
      </ul>
    </details>`,
  styles: [
    `
      :host {
        display: flex;
        gap: 1rem;
        align-items: center;
        min-width: 0;
        flex: 1;
      }
      .trail {
        font-size: 0.86rem;
        color: #526665;
      }
      .trail span {
        margin: 0 0.35rem;
      }
      .account {
        position: relative;
        margin-inline-start: auto;
        color: var(--botica-ink);
      }
      .account summary {
        background: white;
        border-radius: 0.5rem;
        padding: 0.45rem 0.6rem;
        cursor: pointer;
      }
      .account ul {
        left: auto;
        right: 0;
      }
      .account button {
        padding: 0.5rem;
      }
      .search {
        position: relative;
        max-width: 18rem;
        flex: 1;
        min-width: 0;
      }
      input {
        width: 100%;
        padding: 0.45rem 0.7rem;
        border: 1px solid #cad9d2;
        border-radius: 0.5rem;
        background: white;
        color: #233a30;
      }
      ul {
        position: absolute;
        top: 100%;
        left: 0;
        z-index: 60;
        margin: 0.25rem 0;
        min-width: 12rem;
        width: 100%;
        padding: 0.35rem;
        background: white;
        color: #233a30;
        border: 1px solid #cad9d2;
        border-radius: 0.5rem;
        box-shadow: 0 4px 12px #173b3014;
      }
      a,
      .empty {
        display: block;
        padding: 0.5rem;
      }
      a:hover,
      a:focus-visible {
        background: #eff6f1;
      }
      @media (max-width: 63.999rem) {
        .trail {
          display: none;
        }
      }
    `,
  ],
})
export class WorkspaceSearch {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  readonly query = signal('');
  private readonly role = computed(() => normalizeRole(this.auth.currentUser()?.role));
  readonly prefix = computed(() => (this.role() === 'administrador' ? '/admin/' : '/seller/'));
  readonly area = computed(() =>
    this.role() === 'administrador' ? 'Administración' : 'Mostrador',
  );
  private readonly links = computed(() =>
    this.role() === 'administrador' ? admin : this.role() === 'vendedor' ? seller : pharmacy,
  );
  readonly current = computed(
    () =>
      this.links().find((l) => this.prefix() + l[1] === this.url().split(/[?#]/)[0])?.[0] ??
      this.area(),
  );
  readonly results = computed(() =>
    this.links()
      .filter((l) => normalize(l[0]).includes(normalize(this.query().trim())))
      .slice(0, 8),
  );
  logout() {
    this.auth.logout();
  }
  leave(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
      this.query.set('');
  }
  openFirst(event: Event) {
    const link = this.results()[0];
    if (this.query().trim() && link) {
      event.preventDefault();
      this.query.set('');
      void this.router.navigateByUrl(this.prefix() + link[1]);
    }
  }
}
