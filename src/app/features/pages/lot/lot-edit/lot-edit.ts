import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageService } from 'primeng/api';
import { Api } from '../../../../api/api';
import { lotUpdate, LotUpdate$Params, supplierGetall } from '../../../../api/functions';

export function todayLimaDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

export function isValidStrictIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

@Component({
  selector: 'app-lot-edit',
  standalone: true,
  imports: [SectionHeading, 
    CommonModule,
    FormsModule,
    DialogModule,
    InputTextModule,
    ProgressSpinnerModule
  ],
  templateUrl: './lot-edit.html',
  styleUrl: './lot-edit.css',
})
export class LotEdit implements OnInit {
  private readonly api = inject(Api);
  private readonly messageService = inject(MessageService);

  visible = input<boolean>(false);
  lote = input<any>(null);

  visibleChange = output<boolean>();
  guardado = output<void>();

  loading = signal<boolean>(false);
  loadingSuppliers = signal<boolean>(false);
  error = signal<string>('');

  code = signal<string>('');
  expirationDate = signal<string>('');
  purchasePrice = signal<string>('0');
  idSupplier = signal<string>('');

  suppliers = signal<any[]>([]);
  supplierSearch = signal<string>('');
  showSupplierDropdown = signal<boolean>(false);

  isExpiredWarning = computed(() => {
    const exp = this.expirationDate().trim();
    if (!isValidStrictIsoDate(exp)) return false;
    return exp < todayLimaDateString();
  });

  filteredSuppliers = computed(() => {
    const q = this.supplierSearch().toLowerCase().trim();
    const list = this.suppliers();
    if (!q) return list;
    return list.filter(s =>
      s.name?.toLowerCase().includes(q) ||
      s.ruc?.toLowerCase().includes(q)
    );
  });

  constructor() {
    effect(() => {
      const lot = this.lote();
      if (lot) {
        this.code.set(lot.code ?? '');
        this.expirationDate.set(lot.expirationDate ?? '');
        this.purchasePrice.set(String(lot.purchasePrice ?? '0'));
        this.idSupplier.set(lot.idSupplier ?? '');
        this.supplierSearch.set(lot.supplierName && lot.supplierName !== '—' ? lot.supplierName : '');
      } else {
        this.resetForm();
      }
      this.error.set('');
      this.showSupplierDropdown.set(false);
    });
  }

  ngOnInit(): void {
    this.loadSuppliers();
  }

  private loadSuppliers(): void {
    this.loadingSuppliers.set(true);
    this.api.invoke$Response(supplierGetall)
      .then((raw: any) => {
        const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
        if (data.type === 'success') {
          this.suppliers.set((data.listSuppliers ?? []).filter((s: any) =>
            (s.status ?? '').toLowerCase() === 'activo'
          ));
        }
      })
      .catch(() => {
        // Silencioso: el usuario puede conservar o limpiar proveedor incluso si falla carga auxiliar
      })
      .finally(() => {
        this.loadingSuppliers.set(false);
      });
  }

  onSupplierInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.supplierSearch.set(value);
    this.showSupplierDropdown.set(true);
    if (!value.trim()) {
      this.idSupplier.set('');
    }
  }

  selectSupplier(supplier: any): void {
    this.idSupplier.set(supplier.idSupplier);
    this.supplierSearch.set(supplier.name);
    this.showSupplierDropdown.set(false);
  }

  clearSupplier(): void {
    this.idSupplier.set('');
    this.supplierSearch.set('');
    this.showSupplierDropdown.set(false);
  }

  resetForm(): void {
    this.code.set('');
    this.expirationDate.set('');
    this.purchasePrice.set('0');
    this.idSupplier.set('');
    this.supplierSearch.set('');
    this.showSupplierDropdown.set(false);
    this.error.set('');
    this.loading.set(false);
  }

  onCerrar(): void {
    this.visibleChange.emit(false);
  }

  async onGuardar(): Promise<void> {
    this.error.set('');
    const currentLot = this.lote();
    if (!currentLot?.idLot) {
      this.error.set('No se identificó el lote a editar.');
      return;
    }

    const cleanCode = this.code().trim();
    if (!cleanCode) {
      this.error.set('El código del lote es obligatorio.');
      return;
    }
    if (cleanCode.length > 30) {
      this.error.set('El código del lote no debe superar los 30 caracteres.');
      return;
    }

    const cleanDate = this.expirationDate().trim();
    if (!isValidStrictIsoDate(cleanDate)) {
      this.error.set('La fecha de vencimiento no es válida. Use el formato yyyy-MM-dd.');
      return;
    }

    const parsedPrice = Number(this.purchasePrice());
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      this.error.set('El precio de compra debe ser mayor o igual a cero.');
      return;
    }

    if (this.supplierSearch().trim() && !this.idSupplier()) {
      this.error.set('Seleccione un proveedor válido de la lista o limpie el campo.');
      return;
    }

    this.loading.set(true);

    const payload: LotUpdate$Params = {
      body: {
        idLot: currentLot.idLot,
        code: cleanCode,
        expirationDate: cleanDate,
        purchasePrice: parsedPrice,
        idSupplier: this.idSupplier() || null
      }
    };

    try {
      const raw: any = await this.api.invoke$Response(lotUpdate, payload);
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;

      if (data.type === 'success') {
        this.messageService.add({
          severity: this.isExpiredWarning() ? 'warn' : 'success',
          summary: this.isExpiredWarning() ? 'Lote actualizado (vencido)' : 'Lote actualizado',
          detail: data.listMessage?.[0] ?? 'Lote actualizado correctamente.',
          life: 4500
        });
        this.guardado.emit();
        this.visibleChange.emit(false);
      } else {
        this.error.set(data.listMessage?.[0] ?? 'No se pudo actualizar el lote.');
      }
    } catch {
      this.error.set('Error al conectar con el servidor.');
    } finally {
      this.loading.set(false);
    }
  }
}
