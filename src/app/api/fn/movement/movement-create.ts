/* eslint-disable */
/* Adaptado para conservar el cuerpo devuelto por la API. */

import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';


export interface MovementCreate$Params {
      body?: {
'details'?: Array<{
'expirationDate'?: string;
'idLot'?: string | null;
'idProduct'?: string;
'idSupplier'?: string;
'quantity'?: number;
'unitCost'?: number;
}>;
'idUser'?: string;
'observation'?: string;
'type'?: string;
}
}

export function movementCreate(http: HttpClient, rootUrl: string, params?: MovementCreate$Params, context?: HttpContext): Observable<StrictHttpResponse<{ type: string; listMessage: string[]; idMovement?: string; }>> {
  const rb = new RequestBuilder(rootUrl, movementCreate.PATH, 'post');
  if (params) {
    rb.body(params.body, 'application/json');
  }

  return http.request(
    rb.build({ responseType: 'json', accept: 'application/json', context })
  ).pipe(
    filter((r): r is StrictHttpResponse<{ type: string; listMessage: string[]; idMovement?: string; }> => r instanceof HttpResponse)
  );
}

movementCreate.PATH = '/movement/create';
