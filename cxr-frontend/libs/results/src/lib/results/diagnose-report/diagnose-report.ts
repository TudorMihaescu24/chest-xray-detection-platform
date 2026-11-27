import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Card } from 'primeng/card';
import { Button, ButtonLabel } from 'primeng/button';
import { ScrollPanel } from 'primeng/scrollpanel';
import { LucideSparkles, LucideSquarePen } from '@lucide/angular';
import { ReportService } from '@org/data-access';
import { MessageService } from 'primeng/api';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

@Component({
  selector: 'lib-diagnose-report',
  standalone: true,
  imports: [
    Card,
    Button,
    ButtonLabel,
    ScrollPanel,
    LucideSquarePen,
    LucideSparkles,
  ],
  templateUrl: './diagnose-report.html',
  styleUrl: './diagnose-report.scss',
})
export class DiagnoseReport {
  private reportService = inject(ReportService);
  private toastService = inject(MessageService);
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);

  readonly reportId = input.required<string>();
  readonly diagnostic = input<string | null>(null);

  readonly diagnosticUpdated = output<string>();

  readonly generating = signal(false);

  readonly renderedMarkdown = computed<SafeHtml>(() => {
    const content = this.diagnostic();
    if (!content) return '';
    return this.sanitizer.bypassSecurityTrustHtml(marked(content) as string);
  });

  openEdit() {
    this.router.navigate(['/result', this.reportId(), 'edit-diagnostic']);
  }

  generate() {
    this.generating.set(true);
    this.reportService.generateDiagnostic(this.reportId()).subscribe({
      next: (res) => {
        this.diagnosticUpdated.emit(res.data);
        this.generating.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message ?? 'Failed to generate diagnostic.',
        });
        this.generating.set(false);
      },
    });
  }
}
