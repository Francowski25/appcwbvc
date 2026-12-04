import { FilterSearch } from '../filter-search/filter-search';
import { FilterPanel } from '../filter-panel/filter-panel';
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-catalog-status-filter',
  standalone: true,
  imports: [FilterSearch, FilterPanel, CommonModule],
  templateUrl: './catalog-status-filter.html',

})
export class CatalogStatusFilter {
  busquedaValue = input<string>('');
  estadoValue = input<string>('');
  total = input<number>(0);
  totalActivas = input<number>(0);
  totalInactivas = input<number>(0);

  busquedaChange = output<string>();
  estadoChange = output<string>();
  placeholder = input.required<string>();

  estados = [
    { name: 'activo', label: 'Activos', icon: 'pi pi-check-circle', count: () => this.totalActivas() },
    { name: 'inactivo', label: 'Inactivos', icon: 'pi pi-ban', count: () => this.totalInactivas() },
  ];

  hayFiltros = () => !!(this.busquedaValue() || this.estadoValue());

  onBusquedaInput(event: Event): void {
    this.busquedaChange.emit((event.target as HTMLInputElement).value);
  }

  onLimpiarBusqueda(): void {
    this.busquedaChange.emit('');
  }

  onLimpiarTodosLosFiltros(): void {
    this.busquedaChange.emit('');
    this.estadoChange.emit('');
  }
}