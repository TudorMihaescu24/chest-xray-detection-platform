import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Tag } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { DatePipe } from '@angular/common';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AllReportsDTO, ExportService, ReportService } from '@org/data-access';
import { LucideCircleAlert, LucideCopy, LucideEye, LucideShare2, LucideTrash2 } from '@lucide/angular';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Router } from '@angular/router';
import { DialogExportReport } from '@org/dialogs';

@Component({
  selector: 'lib-table-component',
  imports: [
    Button,
    DatePicker,
    DatePipe,
    Dialog,
    FormsModule,
    InputText,
    Tag,
    TableModule,
    LucideEye,
    LucideCircleAlert,
    LucideTrash2,
    LucideShare2,
    LucideCopy,
    ConfirmDialog,
    DialogExportReport,
  ],
  providers: [ConfirmationService],
  templateUrl: './table-component.html',
  styleUrl: './table-component.scss',
})
export class TableComponent {
  private router = inject(Router);
  private toastService = inject(MessageService);
  private confirmService = inject(ConfirmationService);
  private reportService = inject(ReportService);

  readonly pagedReports = input.required<AllReportsDTO[]>();
  readonly reportDeleted = output<string>();

  exportDialogVisible = signal(false);
  exportReportId = signal("");

  confirmDelete(event: Event, reportId: string) {
    this.confirmService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to delete this report?',
      header: 'Danger Zone',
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
        this.reportService.deleteReport(reportId).subscribe({
          next: () => {
            this.reportDeleted.emit(reportId);
          },
          error: (err: Error) => {
            this.toastService.add({
              severity: 'error',
              summary: 'Error',
              detail: err.message,
            });
          },
        });
      },
    });
  }

  viewReport(reportId: string): void {
    this.router.navigate(['/result', reportId]);
  }

  statusSeverity(status: string) {
    return status === 'DRAFT' ? 'warn' : 'success';
  }

  openShareDialog(reportId: string) {
    this.exportReportId.set(reportId);
    this.exportDialogVisible.set(true);
  }
}
