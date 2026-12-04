import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { CollapsibleSummary } from '../../../../shared/components/collapsible-summary/collapsible-summary';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from '../../../../api/api';
import { salePage, saleReceipt, SaleReceipt, PaymentSummary } from '../../../../api/sales-client';
import { SalesKpi } from '../sales-kpi/sales-kpi';
import { SalesSidebar } from '../sales-sidebar/sales-sidebar';
import { SalesTable } from '../sales-table/sales-table';
import { SalesDetail } from '../sales-detail/sales-detail';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-sales-getall',
  standalone: true,
  imports: [SectionHeading, CollapsibleSummary, SalesKpi, SalesSidebar, SalesTable, SalesDetail, DecimalPipe],
  templateUrl: './sales-getall.html',
})
export class SalesGetall implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  ventas = signal<SaleReceipt[]>([]);
  loading = signal<boolean>(true);
  error = signal<string>('');

  busqueda = signal<string>('');
  metodoPagoSeleccionado = signal<string>('');
  estadoSeleccionado = signal<string>('');

  ventaSeleccionada = signal<SaleReceipt | null>(null);
  showDetail = signal<boolean>(false);

  readonly summary = signal<PaymentSummary[]>([]);
  readonly page = signal(0);
  readonly size = signal(10);
  readonly found = signal(0);
  private request = 0;
  private detailRequest = 0;
  private timer?: ReturnType<typeof setTimeout>;
  readonly totalVentas = computed(() => this.summary().reduce((sum, p) => sum + p.countSales, 0));
  readonly montoTotal = computed(() => this.summary().reduce((sum, p) => sum + p.amount, 0));
  readonly ventasHoy = computed(() => this.summary().reduce((sum, p) => sum + p.todayCount, 0));
  readonly montoHoy = computed(() => this.summary().reduce((sum, p) => sum + p.todayAmount, 0));
  readonly ventasCompletadas = computed(() => this.summary().reduce((sum, p) => sum + p.completed, 0));
  readonly ticketPromedio = computed(() => this.ventasCompletadas() ? this.montoTotal()/this.ventasCompletadas() : 0);
  readonly metodosPago = computed(() => this.summary().map(p => ({name:p.method,count:p.countSales})));
  readonly filtrados = this.ventas.asReadonly();

  ngOnInit() { void this.loadVentas(); }
  ngOnDestroy() { clearTimeout(this.timer); this.request++; this.detailRequest++; }
  private async loadVentas() {
    clearTimeout(this.timer);
    const request = ++this.request;
    this.loading.set(true);
    this.error.set('');
    try {
      const { body } = await this.api.invoke$Response(salePage, {page:this.page(), size:this.size(),
        q:this.busqueda().trim(), status:this.estadoSeleccionado(), paymentMethod:this.metodoPagoSeleccionado()});
      if (request !== this.request) return;
      this.ventas.set(body.content);
      this.found.set(body.totalElements);
      this.summary.set(body.summary);
    } catch {
      if (request === this.request) this.error.set('No se pudo cargar el historial.');
    } finally { if (request === this.request) this.loading.set(false); }
  }
  onBusqueda(value: string) {
    this.busqueda.set(value); this.page.set(0); clearTimeout(this.timer); this.request++;
    this.timer = setTimeout(() => void this.loadVentas(), 200);
  }
  onMetodoPagoChange(value: string) { this.metodoPagoSeleccionado.set(value); this.page.set(0); void this.loadVentas(); }
  onEstadoChange(value: string) { this.estadoSeleccionado.set(value); this.page.set(0); void this.loadVentas(); }
  onLimpiarFiltros() {
    this.busqueda.set(''); this.metodoPagoSeleccionado.set(''); this.estadoSeleccionado.set('');
    this.page.set(0); void this.loadVentas();
  }
  onPage(event: {page:number; rows:number}) { this.page.set(event.page); this.size.set(event.rows); void this.loadVentas(); }
  async onVerDetalle(venta: {idSale:string}) {
    const sequence = ++this.detailRequest;
    try {
      const { body } = await this.api.invoke$Response(saleReceipt,{id:venta.idSale});
      if (sequence === this.detailRequest) { this.ventaSeleccionada.set(body); this.showDetail.set(true); }
    } catch { if (sequence === this.detailRequest) this.error.set('No se pudo abrir el comprobante.'); }
  }

  onNuevaVenta(): void {
    this.router.navigate([this.router.url?.startsWith('/seller/') ? '/seller/sales/new' : '/admin/ventas/nueva']);
  }

  protected readonly Number = Number;
}