import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Button, ButtonLabel } from 'primeng/button';
import { LucideChevronLeft, LucideSave } from '@lucide/angular';
import { ReportService } from '@org/data-access';
import { MessageService } from 'primeng/api';
import { Toolbar } from 'primeng/toolbar';
import { Card } from 'primeng/card';
import { SelectButton } from 'primeng/selectbutton';
import { Editor } from 'primeng/editor';
import { ScrollPanel } from 'primeng/scrollpanel';

@Component({
  selector: 'lib-edit-diagnostic',
  imports: [
    FormsModule,
    Button,
    ButtonLabel,
    LucideChevronLeft,
    LucideSave,
    Toolbar,
    Card,
    SelectButton,
    Editor,
    ScrollPanel,
  ],
  templateUrl: './edit-diagnostic.html',
  styleUrl: './edit-diagnostic.scss',
})
export class EditDiagnostic {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reportService = inject(ReportService);
  private toastService = inject(MessageService);
  private sanitizer = inject(DomSanitizer);

  readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  readonly saving = signal(false);
  readonly loading = signal(true);

  readonly sections = ['Summary', 'Findings', 'Impression', 'Recommendation'];
  readonly sectionOptions = this.sections.map((s) => ({ label: s, value: s }));
  activeSection = 'Summary';

  readonly fields = signal<Record<string, string>>(
    this.divideSections(''),
  );

  readonly preview = computed<SafeHtml>(() => {
    const html = this.buildContent(this.fields()).replace(/&nbsp;/g, ' ');
    return this.sanitizer.bypassSecurityTrustHtml(html);
  });

  constructor() {
    this.reportService.getDiagnostic(this.id).subscribe({
      next: (res) => {
        this.fields.set(this.divideSections(res.data ?? ''));
        this.loading.set(false);
      },
      error: () => {
        this.router.navigate(['/result', this.id]);
      },
    });
  }

  private buildContent(fields: Record<string, string>): string {
    return this.sections
      .map((section) => `<h3>${section}</h3>${fields[section]}`)
      .join('');
  }

  private divideSections(content: string): Record<string, string> {
    const result: Record<string, string> = {
      Summary: '',
      Findings: '',
      Impression: '',
      Recommendation: '',
    };

    if (content.includes('<h3>')) {
      for (const section of this.sections) {
        const regex = new RegExp(
          `<h3>${section}</h3>([\\s\\S]*?)(?=<h3>|$)`,
          'i',
        );
        const match = content.match(regex);
        result[section] = match ? match[1].trim() : '';
      }
      return result;
    }

    for (const section of this.sections) {
      const regex = new RegExp(
        `###\\s+${section}\\s*\\n([\\s\\S]*?)(?=\\n###\\s|$)`,
        'i',
      );
      const match = content.match(regex);
      if (match) {
        result[section] = `<p>${match[1].trim()}</p>`;
      }
    }
    return result;
  }

  update(section: string, value: string | null) {
    this.fields.update((current) => ({ ...current, [section]: value ?? '' }));
  }

  back() {
    this.router.navigate(['/result', this.id]);
  }

  save() {
    this.saving.set(true);
    const content = this.buildContent(this.fields());

    this.reportService
      .updateDiagnostic({ reportId: this.id, content })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.router.navigate(['/result', this.id]);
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
}
