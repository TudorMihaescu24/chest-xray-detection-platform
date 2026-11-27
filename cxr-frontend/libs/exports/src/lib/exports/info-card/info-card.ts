import { Component, input } from '@angular/core';
import { LucideClock1, LucideClockAlert, LucideFileCheck, LucideFileClock, LucideFiles, LucideShare2 } from '@lucide/angular';
import { Card } from 'primeng/card';

@Component({
  selector: 'lib-info-card',
  imports: [
    LucideFiles,
    LucideFileClock,
    LucideFileCheck,
    Card,
    LucideClock1,
    LucideClockAlert,
    LucideShare2,
  ],
  templateUrl: './info-card.html',
  styleUrl: './info-card.scss',
})
export class InfoCard {
  readonly header = input.required<string>();
  readonly value = input.required<number>();
  readonly label = input.required<string>();
}
