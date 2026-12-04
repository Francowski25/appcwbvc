import { ListLoading } from '../../../../shared/components/list-loading/list-loading';
import { ListError } from '../../../../shared/components/list-error/list-error';
import { Component, computed, input, output, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';

@Component({
  selector: 'app-sales-table',
  standalone: true,
  imports: [ListLoading, ListError, 
    CommonModule,
    TooltipModule,
    PaginatorModule,
    DecimalPipe
  ],
  templateUrl: './sales-table.html',
})
export class SalesTable {
  serverCount = input<number | null>(null);
  serverPage = input(0);
  serverSize = input(10);
  pageChange = output<{page:number; rows:number}>();
  count = computed(() => this.serverCount() ?? this.filtrados().length);
  first = computed(() => this.serverCount() === null ? this.paginaActual()*this.filasPorPagina() : this.serverPage()*this.serverSize());
  ventas = input.required<any[]>();
  loading = input<boolean>(false);
  error = input<string>('');

  verDetalle = output<any>();
  nuevaVenta = output<void>();
  exportarExcel = output<void>();
  exportarPDF = output<void>();

  filasPorPagina = signal<number>(10);
  paginaActual = signal<number>(0);

  protected readonly Number = Number;

  filtrados = computed(() => this.ventas() || []);

  paginados = computed(() => {
    if (this.serverCount() !== null) return this.filtrados();
    const inicio = this.paginaActual() * this.filasPorPagina();
    const fin = inicio + this.filasPorPagina();
    return this.filtrados().slice(inicio, fin);
  });

  primerRegistro = computed(() => {
    if (this.filtrados().length === 0) return 0;
    return this.first() + 1;
  });

  ultimoRegistro = computed(() => {
    const fin = (this.paginaActual() + 1) * this.filasPorPagina();
    return this.serverCount() === null ? Math.min(fin, this.count()) : this.first() + this.ventas().length;
  });

  onPageChange(event: PaginatorState): void {
    this.pageChange.emit({page:event.page ?? 0,rows:event.rows ?? this.filasPorPagina()});
    this.paginaActual.set(event.page ?? 0);
    if (event.rows) {
      this.filasPorPagina.set(event.rows);
    }
  }
}