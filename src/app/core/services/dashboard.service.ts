import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { unwrap } from '../http/unwrap';
import { DashboardKpiResponse } from '../models/dashboard.model';

const BASE_URL = `${environment.apiUrl}/dashboard`;

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private readonly http: HttpClient) {}

  obtener(idCategoria?: number): Observable<DashboardKpiResponse[]> {
    let params = new HttpParams();
    if (idCategoria !== undefined) {
      params = params.set('id_categoria', idCategoria);
    }
    return this.http
      .get<ApiResponse<DashboardKpiResponse[]>>(BASE_URL, { params })
      .pipe(unwrap<DashboardKpiResponse[]>());
  }
}
