import { Component, input, output } from '@angular/core';
import { SectionHeading } from '../section-heading/section-heading';

@Component({
  selector: 'app-filter-panel',
  imports: [SectionHeading],
  host: { class: 'filter-panel filter-bar', role: 'region', 'aria-label': 'Filtros de búsqueda' },
  template: `
    <header>
      <app-section-heading heading="Filtros de búsqueda" [level]="2" icon="pi-filter" [description]="description()" />
      @if (showClear()) {
        <button type="button" class="clear-filters" (click)="clearFilters.emit()">
          <i class="pi pi-filter-slash" aria-hidden="true"></i> Limpiar filtros
        </button>
      }
    </header>
    <ng-content />
  `,
  styles: `
    :host { display: grid; grid-template-columns: minmax(0, 1fr); }
    header { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between;
      gap: var(--space-3); border-bottom: 1px solid var(--botica-line); padding-bottom: var(--space-3); }
    app-section-heading { flex: 1 1 16rem; }
    .clear-filters { display: inline-flex; align-items: center; gap: var(--space-2);
      min-height: 2.5rem; padding: .5rem .875rem; border: 1px solid var(--surface-line);
      border-radius: var(--radius-control); color: var(--botica-accent); font-weight: 650; cursor: pointer; }
    .clear-filters:hover { background: var(--surface-tint); }
  `,
})
export class FilterPanel {
  readonly description = input.required<string>();
  readonly showClear = input(false);
  readonly clearFilters = output<void>();
}
