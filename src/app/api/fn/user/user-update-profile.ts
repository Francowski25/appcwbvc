/* eslint-disable */
/* Adaptado para conservar el cuerpo devuelto por la API. */

import { HttpClient, HttpContext, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { StrictHttpResponse } from '../../strict-http-response';
import { RequestBuilder } from '../../request-builder';


export interface UserUpdateProfile$Params {
      body?: {
'cellPhone'?: string;
'email'?: string;
'firstName'?: string;
'idUser'?: string;
'image'?: string;
'surName'?: string;
}
}

export function userUpdateProfile(http: HttpClient, rootUrl: string, params?: UserUpdateProfile$Params, context?: HttpContext): Observable<StrictHttpResponse<{ type: string; listMessage: string[]; }>> {
  const rb = new RequestBuilder(rootUrl, userUpdateProfile.PATH, 'put');
  if (params) {
    rb.body(params.body, 'multipart/form-data');
  }

  return http.request(
    rb.build({ responseType: 'json', accept: 'application/json', context })
  ).pipe(
    filter((r): r is StrictHttpResponse<{ type: string; listMessage: string[]; }> => r instanceof HttpResponse)
  );
}

userUpdateProfile.PATH = '/users/updateProfile';
