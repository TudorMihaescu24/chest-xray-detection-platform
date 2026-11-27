import { Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Toolbar } from 'primeng/toolbar';
import { Avatar } from 'primeng/avatar';
import { CredentialDTO, ExportService, Patient } from '@org/data-access';
import { DatePipe } from '@angular/common';
import { Button } from 'primeng/button';
import { LucideDownload } from '@lucide/angular';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'lib-patient-preview',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    Toolbar,
    Avatar,
    DatePipe,
    Button,
    LucideDownload,
  ],
  templateUrl: './patient-preview.html',
  styleUrl: './patient-preview.scss',
})
export class PatientPreview {
  private exportService = inject(ExportService);
  private toastService = inject(MessageService);

  readonly patient = input.required<Patient>();
  readonly modelName = input.required<string>();
  readonly med = input.required<CredentialDTO>();
  readonly reportId = input.required<string>();

  download() {
    const id = this.reportId();
    if (!id) return;
    this.exportService.download(id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: (err: Error) => {
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.message,
        });
      },
    });
  }
}
