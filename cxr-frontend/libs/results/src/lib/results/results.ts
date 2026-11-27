import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Card } from 'primeng/card';
import {
  AffectionService,
  Classification,
  Detection,
  Patient,
  Report,
  ReportService,
  ResultService,
} from '@org/data-access';
import { TableModule } from 'primeng/table';
import { ScrollPanel } from 'primeng/scrollpanel';
import { Button, ButtonLabel } from 'primeng/button';
import { LucideCircleAlert, LucideSquarePen } from '@lucide/angular';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PatientInfo } from './patient-info/patient-info';
import { ClassificationReport } from './classification-report/classification-report';
import { DiagnoseReport } from './diagnose-report/diagnose-report';

@Component({
  selector: 'lib-result',
  imports: [
    RouterLink,
    Card,
    TableModule,
    ScrollPanel,
    Button,
    ButtonLabel,
    LucideSquarePen,
    LucideCircleAlert,
    PatientInfo,
    ClassificationReport,
    DiagnoseReport,
  ],
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class Results {
  private reportService = inject(ReportService);
  private resultService = inject(ResultService);
  readonly affectionService = inject(AffectionService);
  private route = inject(ActivatedRoute);

  readonly result = signal<Report | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly image = computed(() => this.result()?.imageUrl ?? '');

  readonly classifications = computed<Classification[]>(
    () => this.result()?.classifications ?? [],
  );

  readonly detections = computed<Detection[]>(
    () => this.result()?.detections ?? [],
  );

  readonly patient = computed<Patient>(
    () =>
      this.result()?.patient ?? {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        dateOfBirth: '',
        modelName: '',
        gender: '',
      },
  );

  imageRef = viewChild<ElementRef<HTMLImageElement>>('img');
  imgSize = signal({ w: 0, h: 0 });

  selectedIndex = signal(-1);
  hoveredIndex = signal(-1);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.reportService.getReport(id).subscribe({
        next: (res) => {
          this.result.set(res.data);
          this.resultService.setResult(res.data);
          this.loading.set(false);
        },
        error: (err: { error?: { message?: string }; message?: string }) => {
          this.error.set(err.error?.message ?? err.message ?? 'Failed to load report.');
          this.loading.set(false);
        },
      });
    }

    effect((onCleanup) => {
      const img = this.imageRef()?.nativeElement;
      if (!img) return;

      const ro = new ResizeObserver((entries) => {
        const rect = entries[0].contentRect;
        this.imgSize.set({ w: rect.width, h: rect.height });
      });

      ro.observe(img);
      onCleanup(() => ro.disconnect());
    });
  }

  onPatientUpdated(updated: Patient) {
    const current = this.result();
    if (current) this.result.set({ ...current, patient: updated });
  }

  onDiagnosticUpdated(content: string) {
    const current = this.result();
    if (current) this.result.set({ ...current, diagnostic: content });
  }

  selectBox(index: number) {
    this.selectedIndex.update((curr) => (curr === index ? -1 : index));
  }

  hoverBox(index: number) {
    this.hoveredIndex.set(index);
  }

  isSelected = (index: number) => this.selectedIndex() === index;
  isHovered = (index: number) => this.hoveredIndex() === index;

  scaledBoxes = computed(() => {
    const { w, h } = this.imgSize();
    if (!w || !h) return [];

    return this.detections().map((r) => ({
      class_id: r.class_id,
      confidence: r.confidence,
      x: (r.x_center - r.width / 2) * w,
      y: (r.y_center - r.height / 2) * h,
      width: r.width * w,
      height: r.height * h,
    }));
  });
}
