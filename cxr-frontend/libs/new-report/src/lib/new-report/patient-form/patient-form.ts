import { Component, inject, input, OnInit, output } from '@angular/core';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { Patient } from '@org/data-access';

@Component({
  selector: 'lib-patient-form',
  imports: [Card, Select, InputText, ReactiveFormsModule, DatePicker],
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss',
})
export class PatientForm implements OnInit {
  private fb = inject(FormBuilder);

  submitted = input<boolean>(false);
  formPatient = output<Patient | null>();

  readonly patientForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', Validators.required],
    dateOfBirth: ['', Validators.required],
    gender: ['', [Validators.required]],
  });

  protected readonly genderOptions = [
    { label: 'Male', value: 'M' },
    { label: 'Female', value: 'F' },
  ];

  ngOnInit() {
    this.patientForm.valueChanges.subscribe(() => {
      this.formPatient.emit(this.patientForm.valid ? this.patientForm.value : null);
    });
  }

  validate(): boolean {
    this.patientForm.markAllAsTouched();
    return this.patientForm.valid;
  }
}
