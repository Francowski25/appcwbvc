/* eslint-disable */
import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';

export interface NotificationGetall$Params {
  body?: {
    type?: string;
    severity?: string;
    isRead?: boolean | null;
    dateFrom?: string;
    dateTo?: string;
    query?: string;
  };
}

export function notificationGetall(http: HttpClient, rootUrl: string, params?: NotificationGetall$Params, context?: HttpContext): Observable<StrictHttpResponse<void>> {
  const rb = new RequestBuilder(rootUrl, notificationGetall.PATH, 'post');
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

notificationGetall.PATH = '/notification/getall';
