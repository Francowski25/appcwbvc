import { Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  template: `
    @if (icon()) {
      <span class="heading-icon" aria-hidden="true"><i [class]="'pi ' + icon()"></i></span>
    }
    <div>
      @if (level() === 1) {
        <h1 [attr.id]="headingId()">{{ heading() }}</h1>
      } @else {
        <h2 [attr.id]="headingId()">{{ heading() }}</h2>
      }
      <p>{{ description() }}</p>
    </div>
  `,
  styleUrl: './section-heading.css',
})
export class SectionHeading {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input<string>();
  readonly level = input<1 | 2>(1);
  readonly headingId = input<string>();
}
