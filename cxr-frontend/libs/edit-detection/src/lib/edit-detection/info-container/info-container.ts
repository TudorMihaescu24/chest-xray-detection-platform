import { Component, inject, input, model, output, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Button, ButtonLabel } from 'primeng/button';
import { Card } from 'primeng/card';
import { ScrollPanel } from 'primeng/scrollpanel';
import { Select } from 'primeng/select';
import { LucideChevronDown, LucideChevronUp, LucideCircleAlert, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { AffectionService, Detection } from '@org/data-access';
import { Slider } from 'primeng/slider';
import { DialogCreateAffection } from '@org/dialogs';

@Component({
  selector: 'lib-info-container',
  imports: [
    Button,
    ButtonLabel,
    Card,
    FormsModule,
    ReactiveFormsModule,
    LucideCircleAlert,
    LucidePlus,
    LucideTrash2,
    ScrollPanel,
    Select,
    LucideChevronDown,
    LucideChevronUp,
    Slider,
    DialogCreateAffection,
  ],
  templateUrl: './info-container.html',
  styleUrl: './info-container.scss',
})
export class InfoContainer {
  readonly affectionService = inject(AffectionService);

  detections = model.required<Detection[]>();
  selectedIndex = model<number>(-1);
  hoveredIndex = input.required<number>();
  drawMode = input.required<boolean>();

  selectedClassId = model<number>(0);

  hoverBoxEvent = output<number>();
  toggleDrawEvent = output<void>();

  expandedRow = signal(-1);
  dialogVisible = signal(false);
  submitted = signal(false);

  isSelected = (i: number) => this.selectedIndex() === i;
  isHovered = (i: number) => this.hoveredIndex() === i;

  selectBox(index: number) {
    this.selectedIndex.update((i) => (i === index ? -1 : index));
  }

  setActive(index: number) {
    this.expandedRow.update((i) => (i === index ? -1 : index));
  }

  updateClass(index: number, class_id: number) {
    this.detections.update((list) => {
      const updated = [...list];
      updated[index] = { ...updated[index], class_id };
      return updated;
    });
  }

  updateConfidence(index: number, value: number) {
    this.detections.update((list) => {
      const updated = [...list];
      updated[index] = { ...updated[index], confidence: value };
      return updated;
    });
  }

  deleteDetection(index: number) {
    this.detections.update((list) => list.filter((_, i) => i !== index));
    if (this.selectedIndex() === index) this.selectedIndex.set(-1);
    if (this.expandedRow() === index) this.expandedRow.set(-1);
  }

  openCreateDialog() {
    this.dialogVisible.set(true);
  }
}
