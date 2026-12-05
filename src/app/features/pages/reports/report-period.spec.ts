import { TestBed } from '@angular/core/testing';
import { Api } from '../../../api/api';
import { ReportInventory } from './report-inventory/report-inventory';
import { ReportPurchases } from './report-purchases/report-purchases';
import { ReportSales } from './report-sales/report-sales';

describe('Reportes por período', () => {
  for (const Report of [ReportSales, ReportPurchases, ReportInventory]) {
    it(Report.name + ' consulta el mes al abrir y al limpiar', async () => {
      const periods: {from: string; to: string}[] = [];
      const api = {
        async invoke$Response(_: unknown, period?: {from: string; to: string}) {
          if (period) periods.push(period);
          return { body: { type: 'success', detalle: [], resumen: {}, listProducts: [] } };
        },
      };
      TestBed.configureTestingModule({ providers: [{ provide: Api, useValue: api }] });
      const report = TestBed.runInInjectionContext(() => new Report());
      report.ngOnInit();
      await new Promise(resolve => setTimeout(resolve, 0));
      const today = new Date().toLocaleDateString('sv-SE');
      const period = { from: today.slice(0, 8) + '01', to: today };
      expect(periods[0]).toEqual(period);
      expect(report.generated()).toBe(true);
      periods.length = 0;
      report.from.set('2020-01-01');
      report.onLimpiar();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(periods[0]).toEqual(period);
      expect(report.generated()).toBe(true);
    });
  }
});
