import { computed, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import {
  Classification,
  Detection,
  Patient,
  Report,
} from '../models/report.models';

@Injectable({ providedIn: 'root' })
export class ResultService {
  private resultData = signal<Report | undefined>(undefined);

  readonly result = this.resultData.asReadonly();
  readonly image = computed(() => this.resultData()?.imageUrl ?? '');

  readonly classifications = computed<Classification[]>(
    () => this.resultData()?.classifications ?? [],
  );

  readonly detections = computed<Detection[]>(
    () => this.resultData()?.detections ?? [],
  );

  readonly patient = computed<Patient | undefined>(
    () => this.resultData()?.patient,
  );

  getReportHeaderInfo() {
    return this.resultData()?.reportId;
  }

  setResult(report: Report): void {
    this.resultData.set(report);
  }

  clearAll(): void {
    this.resultData.set(undefined);
  }

}
