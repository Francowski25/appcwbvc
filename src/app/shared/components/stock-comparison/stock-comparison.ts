import { Component, computed, input } from '@angular/core';

interface StockLevel {
  name: string;
  stockActual: number;
  stockMinimo: number;
}

@Component({
  selector: 'app-stock-comparison',
  template: `
    @if (products().length) {
      <div class="legend"><span>Actual</span><span>Mínimo</span><small>Unidades</small></div>
      <ul tabindex="0" aria-label="Comparación de existencias por producto">
        @for (product of products(); track $index) {
          <li>
            <strong>{{ product.name }}</strong>
            <div class="bars">
              <div class="track"><span [style.width.%]="100 * product.stockActual / maximum()"></span></div>
              <b><span class="sr-only">Actual </span>{{ product.stockActual }}</b>
              <div class="track minimum"><span [style.width.%]="100 * product.stockMinimo / maximum()"></span></div>
              <b><span class="sr-only">Mínimo </span>{{ product.stockMinimo }}</b>
            </div>
          </li>
        }
      </ul>
    } @else {
      <p>Sin productos en alerta.</p>
    }
  `,
  styles: `
    :host { display: block; --minimum: #67bca5; }
    .legend { display: flex; gap: 1rem; align-items: center; color: var(--botica-muted); font-size: .82rem; }
    .legend small { margin-inline-start: auto; }
    .legend span::before { content: ''; display: inline-block; width: .8rem; height: .55rem;
      background: var(--botica-accent); margin-right: .35rem; border-radius: .2rem; }
    .legend span:nth-child(2)::before, .minimum span { background: var(--minimum); }
    ul { list-style: none; margin: .75rem 0 0; padding: 0 .5rem 0 0;
      max-height: var(--stock-height, 24rem); overflow-y: auto; }
    li { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: .9rem;
      align-items: center; padding-block: .55rem; border-top: 1px solid var(--botica-line); }
    strong, b { font-size: .81rem; color: var(--botica-ink); font-weight: 650; overflow-wrap: anywhere; }
    .bars { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .15rem .5rem; align-items: center; }
    b { text-align: right; font-variant-numeric: tabular-nums; }
    .track { background: #edf4f1; border-radius: 1rem; height: .55rem; }
    .track span { display: block; height: 100%; border-radius: inherit; }
    .track:not(.minimum) span { background: var(--botica-accent); }
    p { color: var(--botica-muted); padding: 2rem 0; text-align: center; }
  `,
})
export class StockComparison {
  readonly products = input.required<StockLevel[]>();
  protected readonly maximum = computed(() =>
    Math.max(1, ...this.products().flatMap(item => [item.stockActual, item.stockMinimo]))
  );
}
