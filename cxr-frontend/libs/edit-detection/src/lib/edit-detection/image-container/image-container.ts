import { Component, effect, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { AffectionService, ReportService } from '@org/data-access';

interface DrawRect { x: number; y: number; w: number; h: number; }
type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

interface ScaledBox {
  class_id: number;
  x_center: number;
  y_center: number;
  confidence: number;
  width: number;
  height: number;
}

@Component({
  selector: 'lib-image-container',
  templateUrl: './image-container.html',
  styleUrl: './image-container.scss',
})
export class ImageContainer {
  private reportService = inject(ReportService);
  readonly affectionService = inject(AffectionService);

  readonly image = signal('');

  reportId = input.required<string>();
  drawMode = input.required<boolean>();
  scaledBoxes = input.required<ScaledBox[]>();
  selectedIndex = input.required<number>();
  hoveredIndex = input.required<number>();
  currentDraw = input.required<DrawRect | null>();
  selectedClassId = input.required<number>();

  startDragEvent = output<{ event: MouseEvent; index: number }>();
  startDragCornerEvent = output<{ event: MouseEvent; index: number; corner: Corner }>();
  startDrawEvent = output<MouseEvent>();

  imageRef = viewChild<ElementRef<HTMLImageElement>>('img');
  svgRef = viewChild<ElementRef<SVGSVGElement>>('svg');
  imgSize = signal({ w: 0, h: 0 });

  constructor() {
    effect(() => {
      const id = this.reportId();
      if (id) {
        this.reportService.getImageUrl(id).subscribe({
          next: (res) => this.image.set(res.data),
        });
      }
    });

    effect((onCleanup) => {
      const img = this.imageRef()?.nativeElement;
      if (!img) return;
      const ro = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        this.imgSize.set({ w: width, h: height });
      });
      ro.observe(img);
      onCleanup(() => ro.disconnect());
    });
  }

  isSelected = (i: number) => this.selectedIndex() === i;
  isHovered = (i: number) => this.hoveredIndex() === i;

  toSvgCoords(event: MouseEvent): { x: number; y: number } {
    const rect = this.svgRef()!.nativeElement.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  getImageRect(): DOMRect {
    return this.imageRef()!.nativeElement.getBoundingClientRect();
  }

  onStartDrag(event: MouseEvent, index: number) {
    this.startDragEvent.emit({ event, index });
  }

  onStartDragCorner(event: MouseEvent, index: number, corner: Corner) {
    this.startDragCornerEvent.emit({ event, index, corner });
  }

  onStartDraw(event: MouseEvent) {
    this.startDrawEvent.emit(event);
  }
}
