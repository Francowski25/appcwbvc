import { DatePipe } from '@angular/common';
import { printableReceipt, ExportService } from '../../../../core/services/export.service';
import { SaleReceipt } from '../../../../api/sales-client';
import { Component, inject, input, output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-sales-detail',
  imports: [DatePipe, DialogModule, DecimalPipe],
  templateUrl: './sales-detail.html',
})
export class SalesDetail {
  visible = input<boolean>(false);
  venta = input<SaleReceipt | null>(null);
  private readonly printer = inject(ExportService);

  print(sale: SaleReceipt) {
    this.printer.generarPDFConPestana(printableReceipt(sale), window.open('', '_blank'));
  }
  visibleChange = output<boolean>();
  protected readonly Number = Number;
}