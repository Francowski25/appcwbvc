import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

interface ModuleNotice {
  type?: string;
  lotCode?: string;
  productName?: string;
  idProduct?: string;
}

function searchTerm(value?: string): string {
  const term = value?.trim() ?? '';
  return ['-', '—'].includes(term) ? '' : term;
}

@Component({
  selector: 'app-notification-link',
  imports: [RouterLink],
  template: `
    @if (destination(); as target) {
      <a class="row-action" [routerLink]="target.route" [queryParams]="target.params"
        (click)="opened.emit()"><i class="pi pi-arrow-up-right" aria-hidden="true"></i>{{ target.label }}</a>
    }
  `,
})
export class NotificationLink {
  readonly notice = input.required<ModuleNotice>();
  readonly opened = output<void>();
  protected readonly destination = computed(() => {
    const n = this.notice();
    if (n.type === 'STOCK_MINIMO') {
      return { route: '/admin/alertas', label: 'Ver stock', params: { buscar: searchTerm(n.productName) || null } };
    }
    if (n.type === 'POR_VENCER' || n.type === 'VENCIDO') {
      return { route: '/admin/inventory/lots', label: 'Ver lotes', params: {
        buscar: searchTerm(n.lotCode) || null, producto: n.idProduct || null,
      } };
    }
    return null;
  });
}
