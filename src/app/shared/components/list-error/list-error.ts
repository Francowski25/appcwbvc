import { Component, input } from '@angular/core';

@Component({
  selector: 'app-list-error',
  host: { role: 'alert' },
  template: `<i class="pi pi-exclamation-circle" aria-hidden="true"></i>
    <div><strong>Ha ocurrido un error</strong><p>{{ message() }}</p></div>`,
  styles: `:host { display: flex; align-items: baseline; gap: var(--space-3); padding: var(--space-4);
    margin: var(--space-4); border-radius: var(--radius-control); background: #fff4f2; color: var(--botica-error); }
    p { margin: .25rem 0 0; overflow-wrap: anywhere; }`,
})
export class ListError {
  readonly message = input.required<string>();
}
