import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-inventory-kpi',
  standalone: true,
  imports: [IndicatorCard],
  templateUrl: './inventory-kpi.html',

})
export class InventoryKpi {
  totalProductos = input.required<number>();
  agotados = input.required<number>();
  criticos = input.required<number>();
  enAlerta = input.required<number>();
  optimos = input.required<number>();
  saludInventario = input.required<number>();
}