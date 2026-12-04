import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-list-loading',
  host: { role: 'status', class: 'listing-cards' },
  template: `
    <span class="sr-only">Cargando resultados…</span>
    @for (row of rows(); track $index) {
      <div class="placeholder" aria-hidden="true"><i></i><i></i><i></i></div>
    }
  `,
  styles: `
    :host { gap: var(--space-4); padding: var(--panel-inset); }
    .placeholder { display: grid; align-content: center; gap: var(--space-3); min-height: 8rem;
      padding: var(--space-4); border: 1px solid var(--botica-line); border-radius: var(--radius-panel);
      background: var(--botica-surface); }
    i { width: 70%; height: .6rem; border-radius: var(--radius-control); background: var(--botica-line); }
    i:first-child { width: 40%; } i:last-child { width: 55%; }
    @media (prefers-reduced-motion: no-preference) {
      i { animation: loading-line 1.4s ease-in-out infinite alternate; }
      @keyframes loading-line { to { opacity: .45; } }
    }
  `,
})
export class ListLoading {
  readonly count = input.required<number>();
  protected readonly rows = computed(() => Array.from({ length: this.count() }));
}
