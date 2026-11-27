import { Component, computed, inject, input, output } from '@angular/core';
import { Card } from 'primeng/card';
import { ScrollPanel } from 'primeng/scrollpanel';
import { AffectionService } from '@org/data-access';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'lib-diagnose-preview',
  standalone: true,
  imports: [Card, ScrollPanel],
  templateUrl: './diagnose-preview.html',
  styleUrl: './diagnose-preview.scss',
})
export class DiagnosePreview {
  private sanitizer = inject(DomSanitizer);
  private readonly = inject(AffectionService);

  readonly diagnostic = input<string | null>(null);

  readonly diagnosticUpdated = output<string>();

  readonly renderedMarkdown = computed<SafeHtml>(() => {
    const content = this.diagnostic();
    if (!content) return '';
    return this.sanitizer.bypassSecurityTrustHtml(marked(content) as string);
  });
}
