import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIChunk, APIResponse } from '../models/common.models';
import {
  AllReportsDTO,
  Detection,
  Patient,
  Report,
  ReportResult,
  UpdateDetectionsDTO,
  UpdateDiagnosticDTO,
  UpdatePatientDTO,
  UpdateReportDTO,
} from '../models/report.models';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/report';

  predict(formData: FormData): Observable<APIChunk<ReportResult | null>> {
    return new Observable((subscriber) => {
      const controller = new AbortController();

      fetch(`${this.apiUrl}/predict`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const reader = response.body!.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop()!;

            for (const line of lines) {
              if (line.trim()) {
                subscriber.next(
                  JSON.parse(line) as APIChunk<ReportResult | null>,
                );
              }
            }
          }

          buffer += decoder.decode();
          if (buffer.trim()) {
            subscriber.next(
              JSON.parse(buffer) as APIChunk<ReportResult | null>,
            );
          }

          subscriber.complete();
        })
        .catch((err) => subscriber.error(err));

      return () => controller.abort();
    });
  }

  getAllReports(): Observable<APIResponse<AllReportsDTO[]>> {
    return this.http.get<APIResponse<AllReportsDTO[]>>(this.apiUrl, {
      withCredentials: true,
    });
  }

  getReport(id: string): Observable<APIResponse<Report>> {
    return this.http.get<APIResponse<Report>>(`${this.apiUrl}/${id}`, {
      withCredentials: true,
    });
  }

  updateStatus(dto: UpdateReportDTO): Observable<APIResponse<Report>> {
    return this.http.patch<APIResponse<Report>>(`${this.apiUrl}/status`, dto, {
      withCredentials: true,
    });
  }

  updatePatient(dto: UpdatePatientDTO): Observable<APIResponse<Patient>> {
    return this.http.patch<APIResponse<Patient>>(
      `${this.apiUrl}/patient`,
      dto,
      { withCredentials: true },
    );
  }

  updateDetections(
    dto: UpdateDetectionsDTO,
  ): Observable<APIResponse<Detection[]>> {
    return this.http.patch<APIResponse<Detection[]>>(
      `${this.apiUrl}/detections`,
      dto,
      { withCredentials: true },
    );
  }

  generateDiagnostic(reportId: string): Observable<APIResponse<string>> {
    return this.http.post<APIResponse<string>>(
      `${this.apiUrl}/${reportId}/diagnostic-generate`,
      null,
      { withCredentials: true },
    );
  }

  updateDiagnostic(dto: UpdateDiagnosticDTO): Observable<APIResponse<string>> {
    return this.http.patch<APIResponse<string>>(
      `${this.apiUrl}/diagnostic`,
      dto,
      { withCredentials: true },
    );
  }

  getImageUrl(id: string): Observable<APIResponse<string>> {
    return this.http.get<APIResponse<string>>(
      `${this.apiUrl}/${id}/image`,
      { withCredentials: true },
    );
  }

  getDetections(id: string): Observable<APIResponse<Detection[]>> {
    return this.http.get<APIResponse<Detection[]>>(
      `${this.apiUrl}/${id}/detections`,
      { withCredentials: true },
    );
  }

  getDiagnostic(id: string): Observable<APIResponse<string | null>> {
    return this.http.get<APIResponse<string | null>>(
      `${this.apiUrl}/${id}/diagnostic`,
      { withCredentials: true },
    );
  }

  deleteReport(id: string): Observable<APIResponse<null>> {
    return this.http.delete<APIResponse<null>>(`${this.apiUrl}/${id}`, {
      withCredentials: true,
    });
  }
}
