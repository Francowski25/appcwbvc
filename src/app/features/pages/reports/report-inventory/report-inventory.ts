import { reportPalette, reportDoughnutOptions } from '../../../../shared/utils/report-palette';
import { StockComparison } from '../../../../shared/components/stock-comparison/stock-comparison';
import { ReportPeriodFilter } from '../../../../shared/components/report-period-filter/report-period-filter';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { CollapsibleSummary } from '../../../../shared/components/collapsible-summary/collapsible-summary';
import { DatePipe } from '@angular/common';
import { downloadReport } from '../../../../shared/utils/report-export';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Api } from '../../../../api/api';
import { productGetall, inventoryReportMovements, inventoryReportExpiring } from '../../../../api/functions';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-report-inventory',
  imports: [StockComparison, ReportPeriodFilter, SectionHeading, IndicatorCard, CollapsibleSummary, DatePipe, ChartModule, TableModule, ButtonModule, DecimalPipe],
  templateUrl: './report-inventory.html',
})
export class ReportInventory implements OnInit {
  exportCsv() {
    downloadReport("reporte-movimientos", {"movementDate":"Fecha","type":"Movimiento","userName":"Responsable","productName":"Producto","lotCode":"Lote","quantity":"Cantidad","observation":"Observación"}, this.movimientos());
  }

  private readonly api = inject(Api);

  from = signal<string>(this.getFirstDayOfMonth());
  to = signal<string>(this.getTodayStr());
  loading = signal<boolean>(false);
  stockError = signal(false);
  loadingStatic = signal<boolean>(true);
  error = signal<string>('');
  generated = signal<boolean>(false);

  productos = signal<any[]>([]);
  movimientos = signal<any[]>([]);
  lotesVencer = signal<any[]>([]);

  // --- KPIs estáticos (siempre visibles) ---
  stockCritico = computed(() =>
    this.productos().filter(p => Number(p.totalStock) <= Number(p.stockMinimum)).length
  );

  agotados = computed(() =>
    this.productos().filter(p => Number(p.totalStock) === 0).length
  );

  valorAlmacen = computed(() =>
    this.productos().reduce((acc, p) =>
      acc + (Number(p.totalStock) * Number(p.priceSale)), 0)
  );

  // --- Gráfica: stock actual vs mínimo (top 10 críticos) ---
  comparison = computed(() => this.productosStockBajo().slice(0, 10).map(p => ({
    name: p.name, stockActual: Number(p.totalStock), stockMinimo: Number(p.stockMinimum)
  })));

  productosStockBajo = computed(() =>
    this.productos().filter(p => Number(p.totalStock) <= Number(p.stockMinimum))
  );

// --- Gráfica dona: movimientos por tipo ---
  donaMovimientosData = computed(() => {
    const agrupado: Record<string, number> = {};
    this.movimientos().forEach(m => {
      const tipo = m.type ?? 'Otro';
      agrupado[tipo] = (agrupado[tipo] ?? 0) + 1;
    });
    return {
      labels: Object.keys(agrupado),
      datasets: [{
        data: Object.values(agrupado),
        backgroundColor: reportPalette,
        hoverOffset: 8,
      }]
    };
  });

  readonly donaOptions = reportDoughnutOptions;

  ngOnInit(): void {
    void this.loadStatic();
    void this.onGenerar();
  }

  private async loadStatic(): Promise<void> {
    this.loadingStatic.set(true);
    try {
      const raw: any = await this.api.invoke$Response(productGetall);
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
      if (data.type === 'success') this.productos.set(data.listProducts ?? []);
      else this.stockError.set(true);
    } catch { this.stockError.set(true); } finally {
      this.loadingStatic.set(false);
    }
  }

  private requestId = 0;

  async onGenerar(): Promise<void> {
    const requestId = ++this.requestId;
    this.loading.set(true);
    this.error.set('');
    this.generated.set(false);
    try {
      const params = { from: this.from(), to: this.to() };
      const [r1, r2] = await Promise.all([
        this.api.invoke$Response(inventoryReportMovements, params),
        this.api.invoke$Response(inventoryReportExpiring),
      ]);
      if (requestId !== this.requestId) return;
      const d1 = this.parse(r1);
      const d2 = this.parse(r2);
      if ([d1, d2].some(result => result.type !== 'success')) throw new Error();
      this.movimientos.set(d1.detalle ?? []);
      this.lotesVencer.set(d2.detalle ?? []);
      this.generated.set(true);
    } catch {
      if (requestId !== this.requestId) return;
      this.error.set('Error al generar el reporte.');
    } finally {
      if (requestId === this.requestId) this.loading.set(false);
    }
  }

  onLimpiar(): void {
    this.from.set(this.getFirstDayOfMonth());
    this.to.set(this.getTodayStr());
    this.movimientos.set([]);
    this.lotesVencer.set([]);
    this.generated.set(false);
    this.error.set('');
    void this.onGenerar();
  }

  private parse(raw: any): any {
    return typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
  }

  private getFirstDayOfMonth(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  }

  private getTodayStr(): string {
    return new Date().toLocaleDateString('sv-SE');
  }

  protected readonly Number = Number;
}