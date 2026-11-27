import { Component, effect, inject, input, model, signal } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ColorPicker } from 'primeng/colorpicker';
import { InputText } from 'primeng/inputtext';
import {
  AffectionService,
  ExportService,
  NewAffectionDTO,
} from '@org/data-access';
import { DatePicker } from 'primeng/datepicker';
import { LucideCopy, LucideDownload } from '@lucide/angular';
import { MessageService } from 'primeng/api';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'lib-dialog-export-report',
  imports: [
    Dialog,
    Button,
    ReactiveFormsModule,
    ColorPicker,
    InputText,
    DatePicker,
    LucideCopy,
    LucideDownload,
  ],
  templateUrl: './dialog-export-report.html',
  styleUrl: './dialog-export-report.scss',
})
export class DialogExportReport {
  private exportService = inject(ExportService);
  private toastService = inject(MessageService);

  protected readonly loading = signal(false);
  protected readonly submitted = signal(false);

  reportId = input.required<string>();
  visible = model.required<boolean>();

  availableUntil = signal<Date | null>(null);
  generatedLink = signal<string | null>(null);

  readonly presets = [
    { label: '1 hour', hours: 1 },
    { label: '24 hours', hours: 24 },
    { label: '7 days', hours: 168 },
    { label: '30 days', hours: 720 },
  ];

  constructor() {
    effect(() => {
      if (this.visible()) {
        this.submitted.set(false);
        this.availableUntil.set(null);
        this.generatedLink.set(null);
      }
    });
  }

  setPreset(hours: number) {
    const date = new Date();
    date.setHours(date.getHours() + hours);
    this.availableUntil.set(date);
    this.generatedLink.set(null);
  }

  generate() {
    const until = this.availableUntil();
    if (!until) return;
    this.loading.set(true);
    this.exportService
      .createExport({ reportId: this.reportId(), availableUntil: until })
      .subscribe({
        next: (res) => {
          this.generatedLink.set(
            `${window.location.origin}/preview/${res.data.token}`,
          );
          this.loading.set(false);
          this.submitted.set(true);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error.message,
          });
          this.loading.set(false);
        },
      });
  }

  isPresetActive(hours: number): boolean {
    const until = this.availableUntil();
    if (!until) return false;
    const expected = new Date();
    expected.setHours(expected.getHours() + hours);
    return Math.abs(until.getTime() - expected.getTime()) < 60_000;
  }

  copyLink() {
    const link = this.generatedLink();
    if (!link) return;
    navigator.clipboard.writeText(link).then(() => {
      this.toastService.add({
        severity: 'success',
        summary: 'Copied',
        detail: 'Link copied to clipboard',
      });
    });
    this.visible.set(false);
    this.submitted.set(false);
  }
}
