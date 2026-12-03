/* eslint-disable */
import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';

export interface LotQuickSearch$Params {
  body?: {
    filterType?: string;
    daysWindow?: number;
    idProduct?: string;
    idSupplier?: string;
    query?: string;
  };
}

export function lotQuickSearch(http: HttpClient, rootUrl: string, params?: LotQuickSearch$Params, context?: HttpContext): Observable<StrictHttpResponse<void>> {
  const rb = new RequestBuilder(rootUrl, lotQuickSearch.PATH, 'post');
  if (params) {
    rb.body(params.body ?? {}, 'application/json');
  } else {
    rb.body({}, 'application/json');
  }

  return http.request(
    rb.build({ responseType: 'text', accept: '*/*', context })
  ).pipe(
    filter((r: any): r is HttpResponse<any> => r instanceof HttpResponse),
    map((r: HttpResponse<any>) => {
      return (r as HttpResponse<any>).clone({ body: undefined }) as StrictHttpResponse<void>;
    })
  );
}

lotQuickSearch.PATH = '/lot/quick-search';
