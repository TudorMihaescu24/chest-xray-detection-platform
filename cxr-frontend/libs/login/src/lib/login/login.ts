import { Component, inject, signal } from '@angular/core';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { Router, RouterLink } from '@angular/router';
import { AuthorizationService, LoginDTO } from '@org/data-access';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'lib-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    ToastModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
class Login {
  private authService = inject(AuthorizationService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  private toastService = inject(MessageService);

  protected readonly loading = signal(false);
  protected readonly submitted = signal(false);

  protected readonly loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  onSubmit() {
    this.submitted.set(true);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const formValues = this.loginForm.value;

    this.loading.set(true);

    const credentials: LoginDTO = {
      email: formValues.email,
      password: formValues.password,
    };

    this.authService.login(credentials).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Logged in successfully.',
        });
        this.authService.verify();
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.toastService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error.message,
        });
      },
    });
  }
}

export default Login;
