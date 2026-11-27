import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Card } from 'primeng/card';
import { LucideCircleAlert } from '@lucide/angular';
import { ScrollPanel } from 'primeng/scrollpanel';
import { AffectionService, Classification, CredentialDTO, Detection, ExportService, Patient, Preview } from '@org/data-access';
import { ActivatedRoute } from '@angular/router';
import { PatientPreview } from './patient-preview/patient-preview';
import { ClassificationPreview } from './classification-preview/classification-preview';
import { DiagnosePreview } from './diagnose-preview/diagnose-preview';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'lib-preview',
  imports: [
    Card,
    LucideCircleAlert,
    ScrollPanel,
    PatientPreview,
    ClassificationPreview,
    DiagnosePreview,
  ],
  templateUrl: './preview-report.html',
  styleUrl: './preview-report.scss',
})
export class PreviewReport {
  private readonly exportService = inject(ExportService);
  readonly affectionService = inject(AffectionService);
  private readonly route = inject(ActivatedRoute);
  readonly preview = signal<Preview | null>(null);
  readonly image = computed(() => this.preview()?.imageUrl ?? '');

  readonly classifications = computed<Classification[]>(
    () => this.preview()?.classifications ?? [],
  );

  readonly detections = computed<Detection[]>(
    () => this.preview()?.detections ?? [],
  );

  readonly medic = computed<CredentialDTO>(() => ({
    firstName: this.preview()?.medicFirstName ?? '',
    lastName: this.preview()?.medicLastName ?? '',
    email: this.preview()?.medicEmail ?? '',
  }));

  readonly patient = computed<Patient>(
    () =>
      this.preview()?.patient ?? {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        dateOfBirth: '',
        gender: '',
      },
  );

  imageRef = viewChild<ElementRef<HTMLImageElement>>('img');
  imgSize = signal({ w: 0, h: 0 });

  selectedIndex = signal(-1);
  hoveredIndex = signal(-1);

  notFound = signal(false);
  expired = signal(false);

  constructor() {
    const token = this.route.snapshot.paramMap.get('token');
    if (token) {
      this.exportService.preview(token).subscribe({
        next: (res) => {
          this.preview.set(res.data);
        },
        error: (err: HttpErrorResponse) => {
          if(err.error.errorCode === 404)
          {
            this.notFound.set(true)
          }
          else if(err.error.errorCode === 410)
          {
            this.expired.set(true)
          }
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
