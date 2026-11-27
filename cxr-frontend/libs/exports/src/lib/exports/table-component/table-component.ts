import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { Export, ExportService } from '@org/data-access';
import { LucideArrowRight, LucideCircleAlert, LucideClockAlert, LucideCopy, LucideMail } from '@lucide/angular';
import { DialogSendEmail } from '@org/dialogs';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-table-component',
  imports: [
    FormsModule,
    Button,
    DatePipe,
    Tag,
    TableModule,
    LucideCircleAlert,
    LucideCopy,
    LucideMail,
    DialogSendEmail,
    LucideClockAlert,
    LucideArrowRight,
  ],
  templateUrl: './table-component.html',
  styleUrl: './table-component.scss',
})
export class TableComponent {
  private toastService = inject(MessageService);
  private exportService = inject(ExportService);
  private router = inject(Router);

  readonly exports = input.required<Export[]>();
  readonly reload = output<void>();

  emailDialogVisible = signal(false);
  selectedExport = signal<Export | null>(null);

  statusName(e: Export) {
    return new Date(e.availableUntil) < new Date() ? 'EXPIRED' : 'ACTIVE';
  }

  statusSeverity(e: Export) {
    return new Date(e.availableUntil) < new Date() ? 'danger' : 'success';
  }

  duration(e: Export): string {
    const ms = new Date(e.availableUntil).getTime() - new Date(e.createdAt).getTime();
    const hours = Math.round(ms / (1000 * 60 * 60));
    if (hours < 24) return `${hours}h`;
    const days = Math.round(hours / 24);
    return `${days}d`;
  }

  expire(token: string) {
    this.exportService.expire(token).subscribe({
      next: () => {
        this.toastService.add({
          severity: 'success',
          summary: 'Expired',
          detail: 'Link has been expired',
        });
        this.reload.emit();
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

  redirect(token: string) {
    this.router.navigate(['/preview', token]);
  }

  copyLink(token: string) {
    const link = `${window.location.origin}/preview/${token}`;
    navigator.clipboard.writeText(link).then(() => {
      this.toastService.add({
        severity: 'success',
        summary: 'Copied',
        detail: 'Link copied to clipboard',
      });
    });
  }

  openEmailDialog(exp: Export) {
    this.emailDialogVisible.set(true);
    this.selectedExport.set(exp);
  }
}
