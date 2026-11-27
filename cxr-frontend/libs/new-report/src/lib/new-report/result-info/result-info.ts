import { Component, effect, input, signal } from '@angular/core';
import { LucideCheck, LucideX } from '@lucide/angular';
import { ProgressSpinner } from 'primeng/progressspinner';

export interface Step {
  label: string;
  status: 'pending' | 'active' | 'success' | 'error';
}

@Component({
  selector: 'lib-result-info',
  imports: [LucideX, LucideCheck, ProgressSpinner],
  templateUrl: './result-info.html',
  styleUrl: './result-info.scss',
})
export class ResultInfo {
  readonly stateNo = input.required<number>();
  readonly hasError = input.required<boolean>();

  readonly steps = signal<Step[]>([
    { label: 'Uploading patient info', status: 'pending' },
    { label: 'Preprocessing image', status: 'pending' },
    { label: 'Analyzing image', status: 'pending' },
    { label: 'Generating report', status: 'pending' },
    { label: 'Retrieving results', status: 'pending' },
  ]);

  constructor() {
    effect(() => {
      const current = this.stateNo();
      const error = this.hasError();

      this.steps.update((steps) =>
        steps.map((s, i) => ({
          ...s,
          status:
            error && i === current
              ? 'error'
              : i < current
                ? 'success'
                : i === current
                  ? 'active'
                  : 'pending',
        })),
      );
    });
  }
}
