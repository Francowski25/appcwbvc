import { Component, input } from '@angular/core';

@Component({
  selector: 'app-notification-kpi',
  standalone: true,
  imports: [],
  templateUrl: './notification-kpi.html',
})
export class NotificationKpi {
  total = input.required<number>();
  noLeidas = input.required<number>();
  porVencer = input.required<number>();
  vencidas = input.required<number>();
  stockMinimo = input.required<number>();
}
