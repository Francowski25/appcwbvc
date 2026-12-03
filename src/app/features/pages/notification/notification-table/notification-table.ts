import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginatorModule } from 'primeng/paginator';

@Component({
  selector: 'app-notification-table',
  standalone: true,
  imports: [CommonModule, PaginatorModule],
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

  formatIsoDate(dateStr?: string | null): string {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr || '—';
    }
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }

  getTypeBadge(type?: string): { label: string; style: string; icon: string } {
    switch (type) {
      case 'VENCIDO':
        return {
          label: 'Vencido',
          style: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: 'pi pi-times-circle text-rose-500'
        };
      case 'POR_VENCER':
        return {
          label: 'Por vencer',
          style: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: 'pi pi-calendar-times text-amber-500'
        };
      case 'STOCK_MINIMO':
        return {
          label: 'Stock mínimo',
          style: 'bg-pink-50 text-pink-700 border-pink-200',
          icon: 'pi pi-exclamation-triangle text-pink-500'
        };
      default:
        return {
          label: type || 'Alerta',
          style: 'bg-slate-100 text-slate-600 border-slate-200',
          icon: 'pi pi-bell text-slate-400'
        };
    }
  }
}
