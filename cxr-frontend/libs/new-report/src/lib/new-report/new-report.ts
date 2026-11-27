import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { PatientForm } from './patient-form/patient-form';
import { ResultInfo } from './result-info/result-info';
import { CxrUploader } from './cxr-uploader/cxr-uploader';
import { InferenceDTO, Patient, ReportService } from '@org/data-access';
import { Toolbar } from 'primeng/toolbar';
import { Button, ButtonLabel } from 'primeng/button';
import { LucideFile } from '@lucide/angular';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';

@Component({
  selector: 'lib-new-report',
  imports: [
    PatientForm,
    ResultInfo,
    CxrUploader,
    Toolbar,
    Button,
    ButtonLabel,
    LucideFile,
    FormsModule,
    ReactiveFormsModule,
    Select,
  ],
  templateUrl: './new-report.html',
  styleUrl: './new-report.scss',
})
export class NewReport {
  private reportService = inject(ReportService);
  private toastService = inject(MessageService);
  private router = inject(Router);

  private patientFormRef = viewChild(PatientForm);

  protected readonly submitted = signal(false);
  protected readonly loading = signal(false);
  protected readonly patient = signal<Patient | null>(null);
  protected readonly file = signal<File | null>(null);
  protected readonly selectedModel = signal<string>('yolo26l');

  protected readonly modelOptions = [
    { label: 'Yolo11l - Model', value: 'yolo11l'},
    { label: 'Yolo26l - Model', value: 'yolo26l' },
    { label: 'Detectron2 (Resnet50) - Model', value: 'detectron2-resnet50' },
    { label: 'Detectron2 (RetinaNet) - Model', value: 'detectron2-retinanet' },
  ];

  protected readonly formFinal = computed<InferenceDTO>(() => ({
    patient: this.patient()!,
    image: this.file()!,
    model: this.selectedModel(),
  }));

  readonly stateNo = signal(-1);
  readonly hasError = signal(false);

  onSubmit() {
    this.submitted.set(true);

    const patientValid = this.patientFormRef()?.validate() ?? false;
    const dto = this.formFinal();

    if (!patientValid || !dto.image) {
      this.toastService.add({
        severity: 'warn',
        summary: 'Incomplete',
        detail: 'Please fill in all required fields.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('image', dto.image);

    const p = dto.patient;
    if (p.id) formData.append('patient.id', p.id);
    formData.append('patient.firstName', p.firstName);
    formData.append('patient.lastName', p.lastName);
    formData.append('patient.email', p.email ?? '');
    formData.append('patient.gender', p.gender ?? '');
    const dob = p.dateOfBirth
      ? new Date(p.dateOfBirth).toISOString().split('T')[0]
      : '';
    formData.append('patient.dateOfBirth', dob);
    formData.append('model', dto.model);

    this.loading.set(true);

    this.reportService.predict(formData).subscribe({
      next: (chunk) => {
        if (chunk.type === 'STATUS') {
          this.stateNo.set(chunk.statusNo);
        } else if (chunk.type === 'ERROR') {
          this.stateNo.set(chunk.statusNo);
          this.hasError.set(true);
          this.toastService.add({
            severity: 'error',
            summary: 'Error',
            detail: chunk.message,
          });
          this.loading.set(false);
        } else if (chunk.type === 'RESULT' && chunk.data) {
          this.stateNo.set(this.stateNo() + 1);
          this.hasError.set(false);
          this.router.navigate(['/result', chunk.data.reportId]);
        }
      },
      error: (err) => {
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.message,
        });
        this.loading.set(false);
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }
}
