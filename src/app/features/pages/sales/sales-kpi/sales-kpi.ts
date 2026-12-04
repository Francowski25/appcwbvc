import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-sales-kpi',
  standalone: true,
  imports: [IndicatorCard, DecimalPipe],
  templateUrl: './sales-kpi.html',
})
export class SalesKpi {
  totalVentas = input.required<number>();
  montoTotal = input.required<number>();
  ventasHoy = input.required<number>();
  montoHoy = input.required<number>();
  ticketPromedio = input.required<number>();
  ventasCompletadas = input.required<number>();
}