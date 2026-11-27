import { Component, computed, effect, inject, signal } from '@angular/core';
import { LucideDownload, LucideEye, LucideMenu, LucideSave, LucideTrash2 } from '@lucide/angular';
import { SideMenu } from '@org/side-menu';
import { Toolbar } from 'primeng/toolbar';
import { ExportService, ReportService, ResultService } from '@org/data-access';
import { Router } from '@angular/router';
import { SelectButton } from 'primeng/selectbutton';
import { Button, ButtonLabel } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';

@Component({
  selector: 'lib-result-app-header',
  imports: [
    LucideMenu,
    LucideSave,
    LucideTrash2,
    SideMenu,
    Toolbar,
    SelectButton,
    Button,
    ButtonLabel,
    FormsModule,
    ConfirmDialog,
    LucideEye,
    LucideDownload,
  ],
  templateUrl: './result-app-header.html',
  styleUrl: './result-app-header.scss',
  providers: [ConfirmationService],
})
export class ResultAppHeader {
  private resultService = inject(ResultService);
  private reportService = inject(ReportService);
  private exportService = inject(ExportService);
  private toastService = inject(MessageService);
  private confirmService = inject(ConfirmationService);

  private router = inject(Router);

  isSideVisible = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);

  readonly reportId = computed(
    () => this.resultService.result()?.reportId ?? '',
  );

  readonly selectedStatus = signal<string>(
    this.resultService.result()?.status ?? 'DRAFT',
  );

  constructor() {
    effect(() => {
      const status = this.resultService.result()?.status;
      if (status) this.selectedStatus.set(status);
    });
  }

  readonly options = [
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Completed', value: 'COMPLETED' },
  ];

  setVisible() {
    this.isSideVisible.set(true);
  }

  save() {
    const id = this.reportId();
    if (!id) return;
    this.saving.set(true);
    this.reportService
      .updateStatus({ reportId: id, status: this.selectedStatus() })
      .subscribe({
        next: () => {
          this.toastService.add({
            severity: 'success',
            summary: 'Saved',
            detail: 'Status updated',
          });
          this.saving.set(false);
          this.router.navigate(['/dashboard']);
        },
        error: (err: Error) => {
          this.toastService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.message,
          });
          this.saving.set(false);
        },
      });
  }

  confirm(event: Event) {
    this.confirmService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to delete this report?',
      header: 'Danger Zone',
      rejectLabel: 'Cancel',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Delete',
        severity: 'danger',
      },

      accept: () => {
        this.delete();
      },
    });
  }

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

  delete() {
    const id = this.reportId();
    if (!id) return;
    this.deleting.set(true);
    this.reportService.deleteReport(id).subscribe({
      next: () => {
        this.resultService.clearAll();
        this.router.navigate(['/dashboard']);
      },
      error: (err: Error) => {
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.message,
        });
        this.deleting.set(false);
      },
    });
  }
}
