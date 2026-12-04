import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-kpi',
  standalone: true,
  imports: [IndicatorCard, CommonModule],
  templateUrl: './product-kpi.html',

})
export class ProductKpi {
  total = input<number>(0);
  agotados = input<number>(0);
  stockBajo = input<number>(0);
  porVencer = input<number>(0);
  totalCategorias = input<number>(0);
  totalLaboratorios = input<number>(0);
  valor = input<number>(0);
  promocionesActivas = input<number>(0);
}