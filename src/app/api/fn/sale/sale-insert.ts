/* eslint-disable */
/* Adaptado para conservar el cuerpo devuelto por la API. */

import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';


export interface SaleInsert$Params {
      body?: {
'discount'?: string | number;
'idCustomer'?: string;
'idUser'?: string;
'items'?: Array<{
'idLot'?: string;
'idProduct'?: string;
'quantity'?: number;
'unitPrice'?: string | number;
}>;
'paymentMethod'?: string;
}
}

export function saleInsert(http: HttpClient, rootUrl: string, params?: SaleInsert$Params, context?: HttpContext): Observable<StrictHttpResponse<{ type: string; listMessage: string[]; idSale?: string; saleNumber?: string; }>> {
  const rb = new RequestBuilder(rootUrl, saleInsert.PATH, 'post');
  if (params) {
    rb.body(params.body, 'application/json');
  }

  return http.request(
    rb.build({ responseType: 'json', accept: 'application/json', context })
  ).pipe(
    filter((r): r is StrictHttpResponse<{ type: string; listMessage: string[]; idSale?: string; saleNumber?: string; }> => r instanceof HttpResponse)
  );
}

saleInsert.PATH = '/sale/save';
