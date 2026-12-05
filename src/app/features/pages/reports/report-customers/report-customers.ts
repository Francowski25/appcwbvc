import { reportPalette, reportDoughnutOptions } from '../../../../shared/utils/report-palette';
import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { IndicatorCard } from '../../../../shared/components/indicator-card/indicator-card';
import { CollapsibleSummary } from '../../../../shared/components/collapsible-summary/collapsible-summary';
import { DatePipe } from '@angular/common';
import { downloadReport } from '../../../../shared/utils/report-export';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Api } from '../../../../api/api';
import { customerGetall, saleGetall } from '../../../../api/functions';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-report-customers',
  imports: [SectionHeading, IndicatorCard, CollapsibleSummary, DatePipe, ChartModule, TableModule, DecimalPipe],
  templateUrl: './report-customers.html',
})
export class ReportCustomers implements OnInit {
  exportCsv() {
    downloadReport("reporte-clientes", {"customerName":"Cliente","customerDocument":"Documento","totalCompras":"Compras","totalGastado":"Importe total"}, this.clientesFrecuentes());
  }

  private readonly api = inject(Api);

  loading = signal<boolean>(true);
  error = signal<string>('');

  clientes = signal<any[]>([]);
  ventas = signal<any[]>([]);

  // --- KPIs ---
  totalClientes = computed(() => this.clientes().length);

  conDni = computed(() => this.clientes().filter(c => c.documentType === 'DNI').length);
  conRuc = computed(() => this.clientes().filter(c => c.documentType === 'RUC').length);

  nuevosEsteMes = computed(() => {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);
    return this.clientes().filter(c => {
      if (!c.createdAt) return false;
      return new Date(c.createdAt) >= inicioMes;
    }).length;
  });

  // --- Clientes frecuentes (más compras) ---
  clientesFrecuentes = computed(() => {
    const conteo: Record<string, any> = {};
    this.ventas()
      .filter(v => v.customerName && v.customerName !== 'Sin cliente')
      .forEach(v => {
        const key = v.customerName;
        if (!conteo[key]) {
          conteo[key] = {
            customerName: v.customerName,
            customerDocument: v.customerDocument ?? '—',
            totalCompras: 0,
            totalGastado: 0,
          };
        }
        conteo[key].totalCompras++;
        conteo[key].totalGastado += Number(v.total ?? 0);
      });

    return Object.values(conteo)
      .sort((a, b) => b.totalCompras - a.totalCompras)
      .slice(0, 10);
  });

  // --- Gráfica dona: tipo de documento ---
  donaTipoDocData = computed(() => ({
    labels: ['DNI', 'RUC', 'Otros'],
    datasets: [{
      data: [
        this.conDni(),
        this.conRuc(),
        this.totalClientes() - this.conDni() - this.conRuc()
      ],
      backgroundColor: reportPalette,
      hoverOffset: 8,
    }]
  }));

  readonly donaOptions = reportDoughnutOptions;

  // --- Gráfica barras: top clientes por gasto ---
  barClientesData = computed(() => {
    const top = this.clientesFrecuentes().slice(0, 6);
    return {
      labels: top.map(c => c.customerName),
      datasets: [{
        label: 'Total gastado (S/)',
        data: top.map(c => c.totalGastado),
        backgroundColor: reportPalette[0],
        borderRadius: 6,
      }]
    };
  });

  barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } }
  };

  ngOnInit(): void {
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading.set(true);
    try {
      const [r1, r2] = await Promise.all([
        this.api.invoke$Response(customerGetall),
        this.api.invoke$Response(saleGetall),
      ]);
      const d1 = this.parse(r1);
      const d2 = this.parse(r2);
      if (d1.type !== 'success' || d2.type !== 'success') throw new Error();
      this.clientes.set(d1.listCustomers ?? []);
      this.ventas.set(d2.listSales ?? []);
    } catch {
      this.error.set('Error al cargar datos.');
    } finally {
      this.loading.set(false);
    }
  }

  private parse(raw: any): any {
    return typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
  }

  protected readonly Number = Number;
}