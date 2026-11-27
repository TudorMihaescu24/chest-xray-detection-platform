import { Component, input } from '@angular/core';
import { LucideFileCheck, LucideFileClock, LucideFiles } from '@lucide/angular';
import { Card } from 'primeng/card';

@Component({
  selector: 'lib-info-card',
  imports: [LucideFiles, LucideFileClock, LucideFileCheck, Card],
  templateUrl: './info-card.html',
  styleUrl: './info-card.scss',
})
export class InfoCard {
  readonly header = input.required<string>();
  readonly value = input.required<number>();
  readonly label = input.required<string>();
}
