import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-collapsible-summary',
  templateUrl: './collapsible-summary.html',
})
export class CollapsibleSummary {
  readonly title = input.required<string>();
  readonly panelId = input.required<string>();
  readonly expanded = signal(true);

  toggle(): void {
    this.expanded.update(open => !open);
  }
}
