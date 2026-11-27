import { Component, inject, input, model, signal } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { HttpErrorResponse } from '@angular/common/http';
import { Export, ExportService } from '@org/data-access';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'lib-dialog-send-email',
  imports: [Dialog, Button, FormsModule, InputText],
  templateUrl: './dialog-send-email.html',
  styleUrl: './dialog-send-email.scss',
})
export class DialogSendEmail {
  private exportService = inject(ExportService);
  private toastService = inject(MessageService);
  emailAddress = signal('');

  readonly loading = signal(false);

  readonly visible = model.required<boolean>();
  readonly export = input.required<Export | null>();

  sendEmail() {
    const exp = this.export();
    const email = this.emailAddress().trim();
    if (!exp || !email) return;
    this.loading.set(true);
    this.exportService.sendEmail(exp.reportId, email).subscribe({
      next: () => {
        this.toastService.add({
          severity: 'success',
          summary: 'Sent',
          detail: `Report sent to ${email}`,
        });
        this.visible.set(false);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message ?? 'Failed to send email',
        });
        this.loading.set(false);
      },
    });
  }
}
