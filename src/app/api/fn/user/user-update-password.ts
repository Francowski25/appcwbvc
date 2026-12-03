/* eslint-disable */
/* Adaptado para conservar el cuerpo devuelto por la API. */

import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';


export interface UserUpdatePassword$Params {
      body?: {
'idUser'?: string;
'password'?: string;
'currentPassword'?: string;
}
}

export function userUpdatePassword(http: HttpClient, rootUrl: string, params?: UserUpdatePassword$Params, context?: HttpContext): Observable<StrictHttpResponse<{ type: string; listMessage: string[]; }>> {
  const rb = new RequestBuilder(rootUrl, userUpdatePassword.PATH, 'put');
  if (params) {
    rb.body(params.body, 'multipart/form-data');
  }

  return http.request(
    rb.build({ responseType: 'json', accept: 'application/json', context })
  ).pipe(
    filter((r): r is StrictHttpResponse<{ type: string; listMessage: string[]; }> => r instanceof HttpResponse)
  );
}

userUpdatePassword.PATH = '/users/updatePassword';
