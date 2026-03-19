import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';

type UserRole = 'user' | 'admin' | 'architect';
type AlertType = 'error' | 'success' | '';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private router = inject(Router);

  isSubmitting = signal(false);
  role = signal<UserRole>('user');

  alertMessage = signal('');
  alertType = signal<AlertType>('');

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  setRole(role: UserRole): void {
    this.role.set(role);
  }

  setAlert(message: string, type: AlertType = 'error'): void {
    this.alertMessage.set(message);
    this.alertType.set(type);
  }

  clearAlert(): void {
    this.alertMessage.set('');
    this.alertType.set('');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.setAlert('Completa correctamente los campos del formulario.');
      return;
    }

    this.isSubmitting.set(true);
    this.clearAlert();

    const payload = this.loginForm.getRawValue() as {
      email: string;
      password: string;
    };

    this.authService.login(payload).subscribe({
      next: (response) => {
        if (!response.user) {
          this.setAlert('La respuesta del servidor no contiene usuario.');
          this.isSubmitting.set(false);
          return;
        }

        if (response.user.role !== this.role()) {
          this.setAlert('El tipo de usuario seleccionado no corresponde con la cuenta.');
          this.isSubmitting.set(false);
          return;
        }

        this.authService.saveSession(response);
        this.setAlert('Inicio de sesión exitoso.', 'success');

        const userRole = response.user.role;

        setTimeout(() => {
          if (userRole === 'admin' || userRole === 'architect') {
            this.router.navigateByUrl('/profile');
            return;
          }

          this.router.navigateByUrl('/requestedQuotes');
        }, 500);
      },
      error: (error) => {
        const backendMessage = error?.error?.message;
        this.setAlert(backendMessage || 'No fue posible iniciar sesión.');
        this.isSubmitting.set(false);
      },
      complete: () => {
        this.isSubmitting.set(false);
      }
    });
  }

  hasError(field: 'email' | 'password', error: string): boolean {
    const control = this.loginForm.get(field);
    return !!control && control.touched && control.hasError(error);
  }
}
