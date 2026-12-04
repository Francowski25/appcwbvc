import { HttpClient, HttpContext } from '@angular/common/http';

import { filter } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { StrictHttpResponse } from './strict-http-response';

function hasBody<T>(r: HttpResponse<T>): r is StrictHttpResponse<T> {
  return r.body !== null;
}

export interface ProductMatch {
  idProduct: string;
  name: string;
  barcode?: string | null;
  priceSale: string;
}

export interface ReceiptItem {
  idSaleDetail: string;
  productName: string;
  lotCode: string;
  quantity: string;
  unitCost: string;
  subtotal: string;
}

export interface SaleReceipt {
  idSale: string;
  saleNumber: string;
  saleDate: string;
  customerName: string;
  customerDocument: string;
  userName: string;
  status: string;
  paymentMethod: string;
  subtotal: string;
  discount: string;
  igv: string;
  total: string;
  detalles: ReceiptItem[];
}

export function searchProducts(
  http: HttpClient,
  root: string,
  params: { q: string },
  context?: HttpContext,
) {
  return http
    .get<ProductMatch[]>(root + '/products/search', { params, context, observe: 'response' })
    .pipe(filter(hasBody));
}

export interface PaymentSummary {
  method: string;
  countSales: number;
  completed: number;
  todayCount: number;
  amount: number;
  todayAmount: number;
}

export function salePage(
  http: HttpClient,
  root: string,
  params: {
    page: number;
    size: number;
    paymentMethod: string;
    q: string;
    status: string;
    from?: string;
    to?: string;
  },
  context?: HttpContext,
) {
  return http
    .get<{
      content: SaleReceipt[];
      totalElements: number;
      summary: PaymentSummary[];
    }>(root + '/sale/page', { params, context, observe: 'response' })
    .pipe(filter(hasBody));
}

export function saleReceipt(
  http: HttpClient,
  root: string,
  params: { id: string },
  context?: HttpContext,
) {
  return http
    .get<SaleReceipt>(root + '/sale/' + encodeURIComponent(params.id) + '/receipt', {
      context,
      observe: 'response',
    })
    .pipe(filter(hasBody));
}
