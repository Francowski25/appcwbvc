import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { DestroyRef, Component, OnInit, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Api } from '../../../../api/api';
import { customerGetall, customerInsert, lotByproduct, saleInsert } from '../../../../api/functions';
import { DecimalPipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { printableReceipt, ExportService } from '../../../../core/services/export.service';
import { environment } from '../../../../environments/environments';
import { apiErrorMessage } from '../../../../api/api-error';
import { debounceTime, distinctUntilChanged, filter, switchMap, catchError } from 'rxjs/operators';
import { of, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { cents, decimal, tax } from '../../../../shared/utils/money';
import { ProductMatch, searchProducts, saleReceipt } from '../../../../api/sales-client';

interface Customer { idCustomer: string; name: string; documentNumber: string; documentType: string; }
interface Lot { idLot: string; code: string; expirationDate: string; currentStock: number; }
interface Reply { type: string; listMessage: string[]; listCustomers?: Customer[]; listLots?: Lot[]; }
function readReply(body: unknown): Reply {
  const parsed = typeof body === 'string' ? JSON.parse(body) : body;
  if (!parsed || typeof parsed.type !== 'string') throw new Error('Respuesta inválida');
  return parsed as Reply;
}

interface ItemVenta {
  idProduct: string;
  productName: string;
  barcode: string;
  idLot: string;
  lotCode: string;
  currentStock: number;
  quantity: number;
  priceText: string;
  unitPrice: number;
  subtotal: number;
  lotes: Lot[];
}

interface ReniecDniResponse {
  first_name: string;
  first_last_name: string;
  second_last_name: string;
  full_name: string;
  document_number: string;
}

@Component({
  selector: 'app-sales-new',
  standalone: true,
  imports: [SectionHeading, DecimalPipe, ToastModule],
  templateUrl: './sales-new.html',
})
export class SalesNew implements OnInit {
  private readonly api = inject(Api);
  private readonly http = inject(HttpClient);
  private readonly messageService = inject(MessageService);
  private readonly exportService = inject(ExportService);
  private readonly documentoSubject$ = new Subject<{ documentType: string; documentNumber: string }>();

  busquedaCliente = signal<string>('');
  showCustomerSearch = signal<boolean>(false);

  clientes = signal<Customer[]>([]);
  productos = signal<ProductMatch[]>([]);
  private readonly destroy = inject(DestroyRef);
  private readonly searchTerms = new Subject<string>();
  readonly catalogBusy = signal(false);
  readonly catalogError = signal(false);
  private catalogRequest = 0;
  readonly invalidDiscount = signal(false);
  loading = signal<boolean>(false);
  loadingCliente = signal<boolean>(false);
  loadingReniec = signal<boolean>(false);
  loadingData = signal<boolean>(true);

  tieneCliente = signal<boolean>(false);
  clienteSeleccionado = signal<Customer | null>(null);
  showNuevoCliente = signal<boolean>(false);
  nuevoCliente = signal({ documentType: 'DNI', documentNumber: '', name: '' });

  metodoPago = signal<string>('Efectivo');
  items = signal<ItemVenta[]>([]);
  descuento = signal<number>(0);
  busquedaProducto = signal<string>('');
  showProductSearch = signal<boolean>(false);

  metodos = ['Efectivo', 'Tarjeta', 'Yape', 'Plin'];

  private readonly subtotalCents = computed(() => this.items().reduce((sum, item) =>
    sum + cents(item.priceText) * BigInt(item.quantity), 0n));
  private readonly baseCents = computed(() => this.subtotalCents() - cents(this.descuento()));
  subtotal = computed(() => Number(decimal(this.subtotalCents())));
  base = computed(() => Number(decimal(this.baseCents())));
  igv = computed(() => Number(decimal(tax(this.baseCents()))));
  total = computed(() => Number(decimal(this.baseCents() + tax(this.baseCents()))));
  productosFiltrados = this.productos.asReadonly();

  clientesFiltrados = computed(() => {
    const query = this.busquedaCliente().toLowerCase().trim();
    if (!query) return this.clientes();

    return this.clientes().filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.documentNumber.includes(query)
    );
  });

  constructor() {
    this.listenDocumentChanges();
    this.searchTerms.pipe(debounceTime(180), takeUntilDestroyed()).subscribe(q => void this.loadProductos(q));
  }

  ngOnInit(): void {
    this.loadData();
  }

  private listenDocumentChanges(): void {
    this.documentoSubject$.pipe(
      debounceTime(400),
      distinctUntilChanged((prev, curr) =>
        prev.documentType === curr.documentType && prev.documentNumber === curr.documentNumber
      ),
      filter(({ documentType, documentNumber }) => {
        if (documentType === 'DNI' && /^[0-9]{8}$/.test(documentNumber)) {
          return true;
        }
        return false;
      }),
      switchMap(({ documentNumber }) => {
        this.loadingReniec.set(true);
        const url = `${environment.urlBase}/api/reniec/${documentNumber}`;

        return this.http.get<ReniecDniResponse>(url).pipe(
          catchError(() => {
            this.messageService.add({
              severity: 'warn',
              summary: 'DNI no encontrado',
              detail: 'No se encontraron datos para este DNI. Ingréselos manualmente.',
              life: 4000
            });
            return of(null);
          })
        );
      }),
      takeUntilDestroyed(this.destroy)
    ).subscribe((res: ReniecDniResponse | null) => {
      this.loadingReniec.set(false);
      if (!res) return;

      const nombreCompleto = `${res.first_name || ''} ${res.first_last_name || ''} ${res.second_last_name || ''}`.trim();

      this.nuevoCliente.update(c => ({
        ...c,
        name: res.full_name || nombreCompleto
      }));
    });
  }

  onModoVentaRapida(): void {
    this.tieneCliente.set(false);
    this.clienteSeleccionado.set(null);
    this.showNuevoCliente.set(false);
  }

  onActivarRegistrarNuevo(): void {
    this.showNuevoCliente.set(true);
    this.clienteSeleccionado.set(null);
  }

  onDocumentTypeChange(tipo: string): void {
    this.nuevoCliente.update(c => ({ ...c, documentType: tipo }));
    this.documentoSubject$.next({
      documentType: tipo,
      documentNumber: this.nuevoCliente().documentNumber
    });
  }

  onDocumentNumberInput(numero: string): void {
    this.nuevoCliente.update(c => ({ ...c, documentNumber: numero }));
    this.documentoSubject$.next({
      documentType: this.nuevoCliente().documentType,
      documentNumber: numero
    });
  }

  onNombreNuevoClienteInput(nombre: string): void {
    this.nuevoCliente.update(c => ({ ...c, name: nombre }));
  }

  onBusquedaCliente(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.busquedaCliente.set(val);
    this.showCustomerSearch.set(true);
  }

  onLimpiarBusquedaCliente(): void {
    this.busquedaCliente.set('');
    this.showCustomerSearch.set(false);
  }

  onSeleccionarClienteExistente(cliente: Customer): void {
    this.seleccionarCliente(cliente);
    this.showCustomerSearch.set(false);
    this.busquedaCliente.set('');
  }

  onCrearClienteDesdeBusqueda(): void {
    this.showNuevoCliente.set(true);
    this.showCustomerSearch.set(false);
  }

  seleccionarCliente(cliente: Customer): void {
    this.clienteSeleccionado.set(cliente);
  }

  private async loadData(): Promise<void> {
    this.loadingData.set(true);
    await Promise.all([this.loadClientes(), this.loadProductos()]);
    this.loadingData.set(false);
  }

  private async loadClientes(): Promise<void> {
    try {
      const raw = await this.api.invoke$Response(customerGetall);
      const data = readReply(raw.body);
      if (data.type === 'success') {
        this.clientes.set(data.listCustomers ?? []);
      }
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los clientes.',
        life: 4000
      });
    }
  }

  openCatalog() {
    this.showProductSearch.set(true);
    void this.loadProductos(this.busquedaProducto().trim());
  }

  leaveCatalog(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.showProductSearch.set(false);
  }

  private async loadProductos(q = ''): Promise<void> {
    const sequence = ++this.catalogRequest;
    const current = () => !this.destroy.destroyed && sequence === this.catalogRequest && q === this.busquedaProducto().trim();
    this.catalogBusy.set(true);
    this.catalogError.set(false);
    try {
      const result = await this.api.invoke$Response(searchProducts, { q });
      if (current()) this.productos.set(result.body);
    } catch {
      if (current()) {
        this.productos.set([]);
        this.catalogError.set(true);
      }
    } finally {
      if (current()) this.catalogBusy.set(false);
    }
  }

  async scan(event: Event): Promise<void> {
    event.preventDefault();
    const q = this.busquedaProducto().trim();
    if (!q) return;
    await this.loadProductos(q);
    if (this.busquedaProducto().trim() !== q) return;
    const match = this.productos().find(p => p.barcode === q || p.idProduct === q);
    if (match) await this.onAgregarProducto(match);
  }

  resetForm(): void {
    this.tieneCliente.set(false);
    this.clienteSeleccionado.set(null);
    this.showNuevoCliente.set(false);
    this.nuevoCliente.set({ documentType: 'DNI', documentNumber: '', name: '' });
    this.metodoPago.set('Efectivo');
    this.items.set([]);
    this.descuento.set(0);
    this.invalidDiscount.set(false);
    this.busquedaProducto.set('');
    this.showProductSearch.set(false);
  }

  onSeleccionarCliente(idCustomer: string): void {
    const cliente = this.clientes().find(c => c.idCustomer === idCustomer);
    if (cliente) this.clienteSeleccionado.set(cliente);
  }

  async onAgregarProducto(producto: ProductMatch): Promise<void> {
    if (this.items().find(i => i.idProduct === producto.idProduct)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Producto duplicado',
        detail: 'El producto ya ha sido agregado a la lista.',
        life: 4000
      });
      return;
    }
    try {
      const raw = await this.api.invoke$Response(lotByproduct, { idProduct: producto.idProduct });
      const data = readReply(raw.body);
      const lotes = data.type === 'success' ? (data.listLots ?? []) : [];
      const hoyLima = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date());
      const vigentes = lotes.filter((lot) =>
        Number(lot.currentStock) > 0 && lot.expirationDate && lot.expirationDate >= hoyLima
      ).sort((left, right) =>
        (left.expirationDate ?? '').localeCompare(right.expirationDate ?? '')
      );
      const primerLote = vigentes[0];

      if (!primerLote) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Sin stock',
          detail: `No hay unidades disponibles para ${producto.name}.`,
          life: 4000
        });
        return;
      }

      if (this.items().some(item => item.idProduct === producto.idProduct)) return;
      this.items.update(list => [...list, {
        idProduct: producto.idProduct,
        productName: producto.name,
        barcode: producto.barcode ?? '',
        idLot: primerLote.idLot,
        lotCode: primerLote.code,
        currentStock: Number(primerLote.currentStock),
        quantity: 1,
        priceText: String(producto.priceSale),
        unitPrice: Number(producto.priceSale),
        subtotal: Number(producto.priceSale),
        lotes: vigentes,
      }]);
      this.busquedaProducto.set('');
      this.showProductSearch.set(false);
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Fallo al cargar los lotes del producto.',
        life: 4000
      });
    }
  }

  onCambiarCantidad(index: number, value: number): void {
    this.items.update(list => {
      const updated = [...list];
      const item = { ...updated[index] };
      item.quantity = Math.max(1, Math.min(Number.isFinite(value) ? Math.trunc(value) : 1, item.currentStock));
      item.subtotal = Number(decimal(BigInt(item.quantity) * cents(item.priceText)));
      updated[index] = item;
      return updated;
    });
  }

  onCambiarLote(index: number, idLot: string): void {
    this.items.update(list => {
      const updated = [...list];
      const item = { ...updated[index] };
      const lote = item.lotes.find((l) => l.idLot === idLot);
      if (lote) {
        item.idLot = lote.idLot;
        item.lotCode = lote.code;
        item.currentStock = Number(lote.currentStock);
        item.quantity = Math.min(item.quantity, item.currentStock);
        item.subtotal = Number(decimal(BigInt(item.quantity) * cents(item.priceText)));
      }
      updated[index] = item;
      return updated;
    });
  }

  onEliminarItem(index: number): void {
    this.items.update(list => list.filter((_, i) => i !== index));
  }

  onDescuento(event: Event): void {
    const value = (event.target as HTMLInputElement).value || '0';
    const valid = /^\d{1,8}(?:\.\d{1,2})?$/.test(value);
    this.invalidDiscount.set(!valid);
    this.descuento.set(valid ? Number(value) : 0);
  }

  onBusquedaProducto(event: Event): void {
    this.busquedaProducto.set((event.target as HTMLInputElement).value);
    this.productos.set([]);
    this.catalogBusy.set(true);
    this.catalogError.set(false);
    this.searchTerms.next(this.busquedaProducto().trim());
    this.showProductSearch.set(true);
  }

  async onGuardarNuevoCliente(): Promise<void> {
    if (!this.nuevoCliente().documentNumber.trim() || !this.nuevoCliente().name.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Campos incompletos',
        detail: 'El documento y el nombre son obligatorios.',
        life: 4000
      });
      return;
    }
    this.loadingCliente.set(true);
    try {
      const raw = await this.api.invoke$Response(customerInsert, { body: { ...this.nuevoCliente() } });
      const data = readReply(raw.body);
      if (data.type !== 'success') {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al registrar',
          detail: data.listMessage[0] ?? 'Error al guardar cliente.',
          life: 5000
        });
        return;
      }
      await this.loadClientes();
      const nuevo = this.clientes().find(c => c.documentNumber === this.nuevoCliente().documentNumber);
      if (nuevo) this.clienteSeleccionado.set(nuevo);
      this.showNuevoCliente.set(false);
      this.nuevoCliente.set({ documentType: 'DNI', documentNumber: '', name: '' });
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Cliente registrado correctamente.',
        life: 4000
      });
    } catch {
      this.messageService.add({
        severity: 'error',
        summary: 'Error de red',
        detail: 'No se pudo guardar el cliente en el servidor.',
        life: 4000
      });
    } finally {
      this.loadingCliente.set(false);
    }
  }

  async onGuardar(): Promise<void> {
    if (this.loading() || this.invalidDiscount() || this.baseCents() < 0n) return;
    if (this.items().length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Faltan productos',
        detail: 'Agrega al menos un producto a la lista de ventas.',
        life: 4000
      });
      return;
    }
    if (this.tieneCliente() && !this.clienteSeleccionado()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Falta cliente',
        detail: 'Selecciona o registra un cliente para continuar.',
        life: 4000
      });
      return;
    }

    const nuevaPestana = window.open('', '_blank');
    if (nuevaPestana) {
      nuevaPestana.document.write(`
        <html>
          <head>
            <title>Generando Boleta...</title>
            <style>
              body { display: flex; justify-content: center; align-items: center; height: 100vh; font-family: sans-serif; color: #374151; background: #f9fafb; margin: 0; }
              .loader { border: 4px solid #f3f3f3; border-top: 4px solid #db2777; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin-bottom: 20px; }
              @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
              .container { text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="loader" style="margin: 0 auto 15px auto;"></div>
              <p>Preparando el comprobante de la venta…</p>
            </div>
          </body>
        </html>
      `);
    }

    const customer = this.clienteSeleccionado();

    const payload = {
      body: {
        idCustomer: customer?.idCustomer,
        paymentMethod: this.metodoPago(),
        discount: decimal(cents(this.descuento())),
        items: this.items().map(i => ({
          idProduct: i.idProduct,
          idLot: i.idLot,
          quantity: i.quantity,
          unitPrice: i.priceText,
        }))
      }
    };

    this.loading.set(true);
    let data: { type: string; listMessage: string[]; idSale?: string };

    try {
      const raw = await this.api.invoke$Response(saleInsert, payload);
      data = raw.body;
    } catch (httpError) {
      if (nuevaPestana) nuevaPestana.close();
      this.messageService.add({
        severity: 'error',
        summary: 'Error en registro',
        detail: apiErrorMessage(httpError, 'No se pudo registrar la venta.'),
        life: 5000
      });
      this.loading.set(false);
      return;
    }

    if (data.type !== 'success' || !data.idSale) {
      if (nuevaPestana) nuevaPestana.close();
      this.messageService.add({
        severity: 'error',
        summary: 'Error en registro',
        detail: data.listMessage?.[0] ?? 'Ocurrió un problema al registrar la venta.',
        life: 5000
      });
      this.loading.set(false);
      return;
    }

    this.messageService.add({
      severity: 'success',
      summary: 'Venta exitosa',
      detail: 'Venta registrada. Abriendo boleta...',
      life: 4000
    });

    try {
      const {body: saved} = await this.api.invoke$Response(saleReceipt, {id: data.idSale});
      const exportData = printableReceipt(saved, customer?.documentType);
      this.exportService.generarPDFConPestana(exportData, nuevaPestana);
    } catch (pdfError) {
      nuevaPestana?.close();
      this.messageService.add({
        severity: 'warn',
        summary: 'Error de Impresión',
        detail: 'La venta se guardó pero no se pudo abrir la boleta automáticamente.',
        life: 6000
      });
    }

    this.resetForm();
    this.loading.set(false);
  }

  protected readonly Number = Number;
}