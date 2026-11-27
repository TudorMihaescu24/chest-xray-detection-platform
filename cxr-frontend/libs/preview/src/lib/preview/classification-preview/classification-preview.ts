import { Component, inject, input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { AffectionService, Classification } from '@org/data-access';
import { Card } from 'primeng/card';

@Component({
  selector: 'lib-classification-preview',
  standalone: true,
  imports: [ProgressBarModule, Card],
  templateUrl: './classification-preview.html',
  styleUrl: './classification-preview.scss',
})
export class ClassificationPreview {
  readonly affectionService = inject(AffectionService);
  readonly results = input.required<Classification[]>();
}
