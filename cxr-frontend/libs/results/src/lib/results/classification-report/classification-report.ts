import { Component, inject, input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { AffectionService, Classification } from '@org/data-access';
import { Card } from 'primeng/card';

@Component({
  selector: 'lib-classification-report',
  standalone: true,
  imports: [ProgressBarModule, Card],
  templateUrl: './classification-report.html',
  styleUrl: './classification-report.scss',
})
export class ClassificationReport {
  readonly affectionService = inject(AffectionService);
  readonly results = input.required<Classification[]>();
}
