import { FilterPanel } from '../../../../shared/components/filter-panel/filter-panel';
import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';

export interface NotificationFilterState {
  query: string;
  type: string;
  readState: 'ALL' | 'UNREAD' | 'READ';
  dateFrom: string;
  dateTo: string;
}

@Component({
  selector: 'app-notification-sidebar',
  standalone: true,
  imports: [FilterPanel, 
    CommonModule,
    FormsModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule
  ],
  templateUrl: './notification-sidebar.html',
})
export class NotificationSidebar {
  typeOptions = [
    { key: '', label: 'Todos los tipos' },
    { key: 'POR_VENCER', label: 'Por vencer' },
    { key: 'VENCIDO', label: 'Vencidos' },
    { key: 'STOCK_MINIMO', label: 'Stock mínimo' }
  ];

  readOptions: Array<{ key: 'ALL' | 'UNREAD' | 'READ'; label: string }> = [
    { key: 'ALL', label: 'Todas' },
    { key: 'UNREAD', label: 'No leídas' },
    { key: 'READ', label: 'Leídas' }
  ];

  loading = input<boolean>(false);

  filtersChange = output<NotificationFilterState>();

  query = signal<string>('');
  type = signal<string>('');
  readState = signal<'ALL' | 'UNREAD' | 'READ'>('ALL');
  dateFrom = signal<string>('');
  dateTo = signal<string>('');
  dateError = signal<string>('');

  hasFilters(): boolean {
    return !!(this.query() || this.type() || this.readState() !== 'ALL' || this.dateFrom() || this.dateTo());
  }

  onTypeSelect(key: string): void {
    this.type.set(key);
    this.emitFilters();
  }

  onReadSelect(key: 'ALL' | 'UNREAD' | 'READ'): void {
    this.readState.set(key);
    this.emitFilters();
  }

  onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.emitFilters();
  }

  onDateChange(): void {
    this.emitFilters();
  }

  limpiarTodo(): void {
    this.query.set('');
    this.type.set('');
    this.readState.set('ALL');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.dateError.set('');
    this.emitFilters();
  }

  private emitFilters(): void {
    const from = this.dateFrom().trim();
    const to = this.dateTo().trim();
    this.dateError.set('');

    if ((from && !this.isStrictIsoDate(from)) || (to && !this.isStrictIsoDate(to))) {
      this.dateError.set('Formato de fecha inválido (yyyy-MM-dd).');
      return;
    }

    if (from && to && from > to) {
      this.dateError.set("La fecha 'Desde' no puede ser mayor que 'Hasta'.");
      return;
    }

    this.filtersChange.emit({
      query: this.query().trim(),
      type: this.type(),
      readState: this.readState(),
      dateFrom: from,
      dateTo: to
    });
  }

  private isStrictIsoDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }
}
