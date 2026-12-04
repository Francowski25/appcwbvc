import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-kpi',
  standalone: true,
  imports: [IndicatorCard],
  templateUrl: './user-kpi.html',

})
export class UserKpi {
  total = input<number>(0);
  activos = input<number>(0);
  inactivos = input<number>(0);
  admins = input<number>(0);
  quimicos = input<number>(0);
  vendedores = input<number>(0);
}