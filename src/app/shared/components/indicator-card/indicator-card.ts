import { Component, input } from '@angular/core';

@Component({
  selector: 'app-indicator-card',
  host: { class: 'indicator-card' },
  template: `
    <div class="indicator-heading">
      <span class="indicator-icon" aria-hidden="true"><i [class]="icon()"></i></span>
      <div class="indicator-label"><ng-content select="[indicatorLabel]" /></div>
    </div>
    <div class="indicator-reading"><ng-content /></div>
  `,
})
export class IndicatorCard {
  readonly icon = input.required<string>();
}
