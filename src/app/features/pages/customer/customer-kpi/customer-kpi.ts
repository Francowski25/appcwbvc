import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-customer-kpi',
  standalone: true,
  imports: [IndicatorCard],
  templateUrl: './customer-kpi.html',

})
export class CustomerKpi {
  totalClientes = input<number>(0);
  clientesHoy = input<number>(0);
  conDni = input<number>(0);
  conRuc = input<number>(0);
  activos = input<number>(0);
  otrosDocs = input<number>(0);
}