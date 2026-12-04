import { ListLoading } from '../../../../shared/components/list-loading/list-loading';
import { notificationBadge } from '../../../../shared/utils/notification-badge';
import { formatIsoDate } from '../../../../shared/utils/format-iso-date';
import { ListError } from '../../../../shared/components/list-error/list-error';
import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginatorModule } from 'primeng/paginator';

@Component({
  selector: 'app-notification-table',
  standalone: true,
  imports: [ListLoading, ListError, CommonModule, PaginatorModule],
  templateUrl: './notification-table.html',
})
export class NotificationTable {
  notifications = input.required<any[]>();
  loading = input<boolean>(false);
  error = input<string>('');
  unreadCount = input<number>(0);

  onMarkRead = output<any>();
  onMarkAllRead = output<void>();

  paginaActual = signal<number>(0);
  filasPorPagina = signal<number>(10);

  paginadas = computed(() => {
    const inicio = this.paginaActual() * this.filasPorPagina();
    return this.notifications().slice(inicio, inicio + this.filasPorPagina());
  });

  primerRegistro = computed(() => {
    if (this.notifications().length === 0) return 0;
    return this.paginaActual() * this.filasPorPagina() + 1;
  });

  ultimoRegistro = computed(() => {
    const ultimo = (this.paginaActual() + 1) * this.filasPorPagina();
    return Math.min(ultimo, this.notifications().length);
  });

  onPageChange(event: any): void {
    this.paginaActual.set(event.page);
    this.filasPorPagina.set(event.rows);
  }

  readonly formatIsoDate = (value?: string | null) => formatIsoDate(value, '—');

  readonly getTypeBadge = notificationBadge;
}
