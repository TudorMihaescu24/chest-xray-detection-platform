import { Component, inject, model, signal } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ColorPicker } from 'primeng/colorpicker';
import { InputText } from 'primeng/inputtext';
import { AffectionService,  NewAffectionDTO } from '@org/data-access';

@Component({
  selector: 'lib-dialog-create-affection',
  imports: [Dialog, Button, ReactiveFormsModule, ColorPicker, InputText],
  templateUrl: './dialog-create-affection.html',
  styleUrl: './dialog-create-affection.scss',
})
export class DialogCreateAffection {
  private fb = inject(FormBuilder);
  private affectionService = inject(AffectionService);

  protected readonly affectionForm: FormGroup = this.fb.group({
    name: ['', [Validators.required]],
    color: ['3b82f6', [Validators.required]],
  });

  protected readonly loading = signal(false);

  visible = model.required<boolean>();

  get colorPreview(): string {
    const c: string = this.affectionForm.get('color')?.value ?? '';
    return c.startsWith('#') ? c : `#${c}`;
  }

  save(): void {
    if (this.affectionForm.invalid) {
      this.affectionForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);

    const formValues = this.affectionForm.value;

    const newAffection: NewAffectionDTO =
    {
      name: formValues.name,
      color: formValues.color
    };

    this.affectionService.add(newAffection);
    this.loading.set(false);
    this.visible.set(false);
  }
}
