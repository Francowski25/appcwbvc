import { Component, input, model, output } from '@angular/core';
import { FilterPanel } from '../filter-panel/filter-panel';

@Component({
  selector: 'app-report-period-filter',
  imports: [FilterPanel],
  template: `
    <app-filter-panel description="Selecciona el período que deseas consultar." [showClear]="true" (clearFilters)="resetPeriod.emit()">
      <div class="filter-fields">
        <label class="filter-date">Desde
          <input type="date" [value]="from()" (change)="from.set(start.value)" #start />
        </label>
        <label class="filter-date">Hasta
          <input type="date" [value]="to()" (change)="to.set(end.value)" #end />
        </label>
        <div class="period-actions">
          <button class="workspace-action" type="button" [disabled]="loading()" (click)="generate.emit()">
            <i [class]="loading() ? 'pi pi-spin pi-spinner' : 'pi pi-refresh'" aria-hidden="true"></i>
            {{ loading() ? 'Generando...' : actionLabel() }}
          </button>
        </div>
      </div>
    </app-filter-panel>
  `,
  styles: `
    .filter-date { display: grid; gap: var(--space-2); }
    .filter-date input { padding: .5rem .75rem; border: 1px solid var(--surface-line); color: var(--botica-ink); }
    .period-actions { align-self: end; }
    @media (max-width: 47.99rem) { .period-actions { align-self: stretch; } }
  `,
})
export class ReportPeriodFilter {
  readonly from = model.required<string>();
  readonly to = model.required<string>();
  readonly loading = input(false);
  readonly actionLabel = input('Generar');
  readonly generate = output<void>();
  readonly resetPeriod = output<void>();
}
