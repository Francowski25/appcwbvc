import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-filter-search',
  host: { class: 'filter-search' },
  template: `
    <label>
      <span>{{ label() }}</span>
      <span class="search-box">
        <i class="pi pi-search" aria-hidden="true"></i>
        <input type="text" [attr.id]="inputId()" [placeholder]="placeholder()" [value]="value()"
          (input)="searchInput.emit($event)" />
      </span>
    </label>
    @if (value()) {
      <button type="button" aria-label="Limpiar búsqueda" (click)="clearSearch.emit()">
        <i class="pi pi-times" aria-hidden="true"></i>
      </button>
    }
  `,
  styles: `
    :host { display: block; position: relative; }
    label { display: grid; gap: var(--space-2); }
    .search-box { position: relative; display: block; }
    .search-box i { position: absolute; inset-inline-start: .75rem; top: 50%;
      transform: translateY(-50%); color: var(--botica-muted); pointer-events: none; }
    input { width: 100%; min-width: 0; min-height: 2.75rem; padding: .5rem 2.75rem .5rem 2.25rem;
      background: var(--botica-surface); border: 1px solid var(--surface-line);
      border-radius: var(--radius-control); font-size: var(--text-sm); font-weight: 400; }
    button { position: absolute; inset-inline-end: 1px; bottom: 1px; height: calc(2.75rem - 2px);
      width: 2.5rem; color: var(--botica-muted); border-radius: var(--radius-control); cursor: pointer; }
    button:hover { background: var(--surface-tint); }
  `,
})
export class FilterSearch {
  readonly label = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly value = input.required<string>();
  readonly inputId = input<string>();
  readonly searchInput = output<Event>();
  readonly clearSearch = output<void>();
}
