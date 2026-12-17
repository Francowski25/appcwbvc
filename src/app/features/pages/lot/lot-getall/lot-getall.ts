import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { CollapsibleSummary } from '../../../../shared/components/collapsible-summary/collapsible-summary';
import { ActivatedRoute } from '@angular/router';
import { Component, DestroyRef, input, OnInit, signal, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Api } from '../../../../api/api';
import { LotKpi } from '../lot-kpi/lot-kpi';
import { LotSidebar, Proveedor, EstadoLote, ProductoFiltro, ConsultaRapidaOption } from '../lot-sidebar/lot-sidebar';
import { LotTable } from '../lot-table/lot-table';
import { LotStock } from '../ui/lot-stock/lot-stock';
import { LotStatus } from '../ui/lot-status/lot-status';
import { LotEdit } from '../lot-edit/lot-edit';
import { lotGetall, lotQuickSearch } from '../../../../api/functions';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-lots',
  standalone: true,
  imports: [SectionHeading, CollapsibleSummary, 
    LotKpi,
    LotSidebar,
    LotTable,
    LotStock,
    LotStatus,
    LotEdit,
    DecimalPipe
  ],
  templateUrl: './lot-getall.html',
})
export class LotGetall implements OnInit {
  private readonly api = inject(Api);

  readonly embedded = input(false);
  lotes = signal<any[]>([]);
  quickFilteredLots = signal<any[] | null>(null);
  loading = signal<boolean>(true);
  error = signal<string>('');

  busqueda = signal<string>('');
  proveedorSeleccionado = signal<string>('');
  estadoSeleccionado = signal<string>('');
  productoSeleccionado = signal<string>('');
  consultaRapidaSeleccionada = signal<string>('ALL');

  selectedLot = signal<any>(null);
  showEditDialog = signal<boolean>(false);

  proveedores = computed<Proveedor[]>(() => {
    return this.lotes().reduce((acc: Proveedor[], l: any) => {
      const nombre = l.supplierName || 'Sin proveedor';
      const item = acc.find(p => p.name.toLowerCase() === nombre.toLowerCase());
      if (item) {
        item.count++;
      } else {
        acc.push({ name: nombre, count: 1 });
      }
      return acc;
    }, []);
  });

  estados = computed<EstadoLote[]>(() => {
    return this.lotes().reduce((acc: EstadoLote[], l: any) => {
      const estado = l.expirationStatus || 'Sin estado';
      const item = acc.find(e => e.name.toLowerCase() === estado.toLowerCase());
      if (item) {
        item.count++;
      } else {
        acc.push({ name: estado, count: 1 });
      }
      return acc;
    }, []);
  });

  productosFiltro = computed<ProductoFiltro[]>(() => {
    return this.lotes().reduce((acc: ProductoFiltro[], l: any) => {
      if (!l.idProduct || !l.productName || l.productName === '—') return acc;
      const item = acc.find(p => p.idProduct === l.idProduct);
      if (item) {
        item.count++;
      } else {
        acc.push({ idProduct: l.idProduct, name: l.productName, count: 1 });
      }
      return acc;
    }, []);
  });

  consultasRapidas = computed<ConsultaRapidaOption[]>(() => [
    { key: 'ALL', label: 'Todos', icon: 'pi pi-th-large', count: this.totalLotes() },
    { key: 'LOW_STOCK', label: 'Stock mínimo', icon: 'pi pi-exclamation-triangle', count: this.lotesStockMinimo() },
    { key: 'EXPIRING', label: 'Por vencer', icon: 'pi pi-clock', count: this.porVencer() },
    { key: 'EXPIRED', label: 'Vencidos', icon: 'pi pi-calendar-times', count: this.vencidos() },
    { key: 'OUT_OF_STOCK', label: 'Agotados', icon: 'pi pi-ban', count: this.agotados() },
    { key: 'VALID', label: 'Vigentes', icon: 'pi pi-check-circle', count: this.optimos() },
  ]);

  filtrados = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    const prov = this.proveedorSeleccionado().toLowerCase().trim();
    const estado = this.estadoSeleccionado().toLowerCase().trim();
    const prod = this.productoSeleccionado().trim();

    let lista = this.quickFilteredLots() ?? this.lotes();

    if (prod) {
      lista = lista.filter((l: any) => l.idProduct === prod);
    }
    if (prov) {
      lista = lista.filter((l: any) => l.supplierName?.toLowerCase().includes(prov));
    }
    if (estado) {
      lista = lista.filter((l: any) => l.expirationStatus?.toLowerCase().includes(estado));
    }
    if (q) {
      lista = lista.filter((l: any) =>
        l.code?.toLowerCase().includes(q) ||
        l.productName?.toLowerCase().includes(q) ||
        l.lotNumber?.toLowerCase().includes(q)
      );
    }

    return lista;
  });

  totalLotes = computed(() => this.lotes().length);

  optimos = computed(() =>
    this.lotes().filter(l => l.expirationStatus === 'Vigente' || l.expirationStatus === 'Óptimo').length
  );

  porVencer = computed(() =>
    this.lotes().filter(l => l.expirationStatus === 'Por vencer').length
  );

  vencidos = computed(() =>
    this.lotes().filter(l => l.expirationStatus === 'Vencido').length
  );

  agotados = computed(() =>
    this.lotes().filter(l => Number(l.currentStock) === 0).length
  );

  lotesStockMinimo = computed(() =>
    this.lotes().filter(l => Boolean(l.isLowStock)).length
  );

  stockMinimo = computed(() => {
    const ids = new Set<string>();
    this.lotes().forEach(l => {
      if (l.isLowStock) {
        ids.add(String(l.idProduct || l.productName || l.code));
      }
    });
    return ids.size;
  });

  valorAlmacen = computed(() =>
    this.lotes().reduce((acc, l) =>
      acc + (Number(l.currentStock) * Number(l.purchasePrice)), 0)
  );

  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute, { optional: true });

  ngOnInit(): void {
    this.route?.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.productoSeleccionado.set(params.get('producto') ?? '');
      this.busqueda.set(params.get('buscar') ?? '');
      this.proveedorSeleccionado.set('');
      this.estadoSeleccionado.set('');
      this.consultaRapidaSeleccionada.set('ALL');
      this.quickFilteredLots.set(null);
    });
    this.loadLotes();
  }

  private loadLotes(): void {
    this.loading.set(true);
    this.error.set('');

    this.api.invoke$Response(lotGetall).then((raw: any) => {
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;

      if (data.type !== 'success') {
        this.error.set(data.listMessage?.[0] ?? 'Error al cargar lotes.');
        return;
      }

      this.lotes.set(data.listLots ?? []);

    }).catch(() => {
      this.error.set('Error al cargar lotes.');
    }).finally(() => {
      this.loading.set(false);
    });
  }

  private ejecutarConsultaRapida(filterType: string, idProduct: string): void {
    this.loading.set(true);
    this.error.set('');

    this.api.invoke$Response(lotQuickSearch, {
      body: {
        filterType,
        idProduct: idProduct || undefined
      }
    }).then((raw: any) => {
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
      if (data.type !== 'success') {
        this.error.set(data.listMessage?.[0] ?? 'Error al ejecutar la consulta rápida.');
        return;
      }
      this.quickFilteredLots.set(data.listLots ?? []);
    }).catch(() => {
      this.error.set('Error al ejecutar la consulta rápida.');
    }).finally(() => {
      this.loading.set(false);
    });
  }

  onBusqueda(value: string): void {
    this.busqueda.set(value);
  }

  onProveedorChange(name: string): void {
    this.proveedorSeleccionado.set(name);
  }

  onEstadoChange(name: string): void {
    this.estadoSeleccionado.set(name);
  }

  onProductoChange(idProduct: string): void {
    this.productoSeleccionado.set(idProduct);
    if (this.consultaRapidaSeleccionada() !== 'ALL' || idProduct) {
      this.ejecutarConsultaRapida(this.consultaRapidaSeleccionada(), idProduct);
    } else {
      this.quickFilteredLots.set(null);
    }
  }

  onConsultaRapidaChange(filterType: string): void {
    this.consultaRapidaSeleccionada.set(filterType);
    if (filterType === 'ALL' && !this.productoSeleccionado()) {
      this.quickFilteredLots.set(null);
      return;
    }
    this.ejecutarConsultaRapida(filterType, this.productoSeleccionado());
  }

  onEditar(lote: any): void {
    this.selectedLot.set(lote);
    this.showEditDialog.set(true);
  }

  onLoteGuardado(): void {
    this.loadLotes();
    if (this.consultaRapidaSeleccionada() !== 'ALL' || this.productoSeleccionado()) {
      this.ejecutarConsultaRapida(this.consultaRapidaSeleccionada(), this.productoSeleccionado());
    }
  }
}
