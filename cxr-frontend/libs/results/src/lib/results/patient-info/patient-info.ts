import { Component, inject, input, model, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Toolbar } from 'primeng/toolbar';
import { Avatar } from 'primeng/avatar';
import { Button, ButtonLabel } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { LucideSquarePen } from '@lucide/angular';
import { Patient, ReportService } from '@org/data-access';
import { MessageService } from 'primeng/api';
import { DatePipe } from '@angular/common';

function minAge(years: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;
    const dob = value instanceof Date ? value : new Date(value);
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - years);
    return dob <= cutoff ? null : { minAge: { required: years } };
  };
}

@Component({
  selector: 'lib-patient-info',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    Toolbar,
    Avatar,
    Button,
    Dialog,
    InputText,
    Select,
    DatePicker,
    LucideSquarePen,
    DatePipe,
    ButtonLabel,
  ],
  templateUrl: './patient-info.html',
  styleUrl: './patient-info.scss',
})
export class PatientInfo {
  private fb = inject(FormBuilder);
  private reportService = inject(ReportService);
  private toastService = inject(MessageService);

  readonly patient = input.required<Patient>();
  readonly reportId = input.required<string>();
  readonly modelName = input.required<string>();

  readonly patientUpdated = output<Patient>();

  edit = model(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);

  readonly genderOptions = [
    { label: 'Male', value: 'M' },
    { label: 'Female', value: 'F' },
  ];

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    gender: ['', Validators.required],
    dateOfBirth: [null as Date | null, [Validators.required, minAge(18)]],
  });

  openEdit() {
    const p = this.patient();
    this.submitted.set(false);
    this.form.patchValue({
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      gender: p.gender,
      dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth) : null,
    });
    this.edit.set(true);
  }

  save() {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();

    const dob =
      v.dateOfBirth instanceof Date
        ? v.dateOfBirth.toISOString().split('T')[0]
        : (v.dateOfBirth ?? '');

    const updated: Patient = {
      ...this.patient(),
      firstName: v.firstName!,
      lastName: v.lastName!,
      email: v.email!,
      gender: v.gender!,
      dateOfBirth: dob,
    };

    this.saving.set(true);
    this.reportService
      .updatePatient({ reportID: this.reportId(), patient: updated })
      .subscribe({
        next: (res) => {
          this.patientUpdated.emit(res.data);
          this.edit.set(false);
          this.saving.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.add({
            severity: 'error',
            summary: 'Error',
            detail: err.error?.message ?? 'Failed to update patient.',
          });
          this.saving.set(false);
        },
      });
  }

  cancel() {
    this.edit.set(false);
  }
}
