import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-lot-kpi',
  standalone: true,
  imports: [IndicatorCard, DecimalPipe],
  templateUrl: './lot-kpi.html',
})
export class LotKpi {
  totalLotes = input.required<number>();
  optimos = input.required<number>();
  porVencer = input.required<number>();
  vencidos = input.required<number>();
  agotados = input.required<number>();
  stockMinimo = input<number>(0);
  valorAlmacen = input.required<number>();
}