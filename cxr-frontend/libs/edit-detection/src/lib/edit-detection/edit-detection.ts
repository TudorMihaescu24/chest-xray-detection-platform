import {
  Component,
  computed,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Button, ButtonLabel } from 'primeng/button';
import { Toolbar } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { LucideChevronLeft, LucideSave } from '@lucide/angular';
import { Detection, ReportService } from '@org/data-access';
import { ImageContainer } from './image-container/image-container';
import { InfoContainer } from './info-container/info-container';

interface DrawRect { x: number; y: number; w: number; h: number; }
type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

@Component({
  selector: 'lib-dashboard-edit',
  imports: [
    Button,
    ButtonLabel,
    FormsModule,
    LucideChevronLeft,
    LucideSave,
    Toolbar,
    ImageContainer,
    InfoContainer,
  ],
  templateUrl: './edit-detection.html',
  styleUrl: './edit-detection.scss',
})
export class EditDetection {
  private reportService = inject(ReportService);
  private toastService = inject(MessageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  detections = signal<Detection[]>([]);

  imageContainerRef = viewChild(ImageContainer);

  saving = signal(false);
  selectedIndex = signal(-1);
  hoveredIndex = signal(-1);

  drawMode = signal(false);
  selectedClassId = signal(0);
  currentDraw = signal<DrawRect | null>(null);
  private drawStart = { x: 0, y: 0 };

  private drag = {
    index: -1,
    startMouseX: 0,
    startMouseY: 0,
    startBoxX: 0,
    startBoxY: 0,
  };
  private resize = { index: -1, fixedX: 0, fixedY: 0 };

  scaledBoxes = computed(() => {
    const { w, h } = this.imageContainerRef()?.imgSize() ?? { w: 0, h: 0 };
    if (!w || !h) return [];
    return this.detections().map((r) => ({
      id: r.id,
      class_id: r.class_id,
      x_center: r.x_center - r.width / 2,
      y_center: r.y_center - r.height / 2,
      confidence: r.confidence,
      width: r.width,
      height: r.height,
    }));
  });

  constructor() {
    this.reportService.getDetections(this.id).subscribe({
      next: (res) => {
        this.detections.set(res.data);
      },
      error: () => {
        this.router.navigate(['/result', this.id]);
      },
    });
  }

  back() {
    this.router.navigate(['/result', this.id]);
  }

  save() {
    this.saving.set(true);
    this.reportService
      .updateDetections({ reportID: this.id, detections: this.detections() })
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

  hoverBox(index: number) {
    this.hoveredIndex.set(index);
  }

  startDrag(event: MouseEvent, index: number) {
    event.preventDefault();
    const d = this.detections()[index];
    this.drag = {
      index,
      startMouseX: event.clientX,
      startMouseY: event.clientY,
      startBoxX: d.x_center,
      startBoxY: d.y_center,
    };
  }

  startDragCorner(event: MouseEvent, index: number, corner: Corner) {
    event.preventDefault();
    event.stopPropagation();
    const b = this.detections()[index];
    const left = b.x_center - b.width / 2,
      right = b.x_center + b.width / 2;
    const top = b.y_center - b.height / 2,
      bottom = b.y_center + b.height / 2;
    this.resize = {
      index,
      fixedX: corner.includes('left') ? right : left,
      fixedY: corner.includes('top') ? bottom : top,
    };
  }

  toggleDraw() {
    this.drawMode.update((v) => !v);
    this.currentDraw.set(null);
  }

  startDraw(event: MouseEvent) {
    event.preventDefault();
    const { x, y } = this.imageContainerRef()!.toSvgCoords(event);
    this.drawStart = { x, y };
    this.currentDraw.set({ x, y, w: 0, h: 0 });
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    const imageContainer = this.imageContainerRef();
    if (!imageContainer) return;

    if (this.currentDraw()) {
      const { x, y } = imageContainer.toSvgCoords(event);
      this.currentDraw.set({
        x: Math.min(this.drawStart.x, x),
        y: Math.min(this.drawStart.y, y),
        w: Math.abs(x - this.drawStart.x),
        h: Math.abs(y - this.drawStart.y),
      });
      return;
    }

    const { w, h } = imageContainer.imgSize();
    if (!w || !h) return;

    if (this.drag.index !== -1) {
      const deltaX = (event.clientX - this.drag.startMouseX) / w;
      const deltaY = (event.clientY - this.drag.startMouseY) / h;
      this.detections.update((list) => {
        const updated = [...list];
        updated[this.drag.index] = {
          ...updated[this.drag.index],
          x_center: this.drag.startBoxX + deltaX,
          y_center: this.drag.startBoxY + deltaY,
        };
        return updated;
      });
      return;
    }

    if (this.resize.index !== -1) {
      const rect = imageContainer.getImageRect();
      const mouseX = (event.clientX - rect.left) / w;
      const mouseY = (event.clientY - rect.top) / h;
      const left = Math.min(this.resize.fixedX, mouseX),
        right = Math.max(this.resize.fixedX, mouseX);
      const top = Math.min(this.resize.fixedY, mouseY),
        bottom = Math.max(this.resize.fixedY, mouseY);
      this.detections.update((list) => {
        const updated = [...list];
        updated[this.resize.index] = {
          ...updated[this.resize.index],
          x_center: (left + right) / 2,
          y_center: (top + bottom) / 2,
          width: right - left,
          height: bottom - top,
        };
        return updated;
      });
    }
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    const draw = this.currentDraw();
    if (draw && draw.w > 0.02 && draw.h > 0.02) {
      this.detections.update((list) => [
        ...list,
        {
          class_id: this.selectedClassId(),
          confidence: 1.0,
          x_center: draw.x + draw.w / 2,
          y_center: draw.y + draw.h / 2,
          width: draw.w,
          height: draw.h,
        },
      ]);
    }
    this.currentDraw.set(null);
    this.drawMode.set(false);
    this.drag.index = -1;
    this.resize.index = -1;
  }
}
