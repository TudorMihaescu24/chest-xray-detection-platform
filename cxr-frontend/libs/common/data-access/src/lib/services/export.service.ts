import { inject, Injectable } from '@angular/core';
import { APIResponse, NewExport, Preview } from '@org/data-access';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Export } from '../models/export.models';

@Injectable({ providedIn: 'root' })
export class ExportService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/export';

  getAll(): Observable<APIResponse<Export[]>> {
    return this.http.get<APIResponse<Export[]>>(this.apiUrl, {
      withCredentials: true,
    });
  }

  createExport(exportInfo: NewExport): Observable<APIResponse<Export>> {
    return this.http.post<APIResponse<Export>>(this.apiUrl, exportInfo, {
      withCredentials: true,
    });
  }

  expire(token: string): Observable<APIResponse<null>> {
    return this.http.post<APIResponse<null>>(
      `${this.apiUrl}/expire/${token}`,
      null,
      { withCredentials: true },
    );
  }

  preview(token: string): Observable<APIResponse<Preview>> {
    return this.http.get<APIResponse<Preview>>(
      `${this.apiUrl}/preview/${token}`,
    );
  }

  download(reportId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${reportId}/download`, {
      withCredentials: true,
      responseType: 'blob',
    });
  }

  sendEmail(reportId: string, email: string): Observable<APIResponse<null>> {
    return this.http.post<APIResponse<null>>(
      `${this.apiUrl}/${reportId}/email`,
      { email },
      { withCredentials: true },
    );
  }
}
