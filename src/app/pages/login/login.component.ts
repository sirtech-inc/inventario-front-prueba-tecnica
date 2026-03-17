import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  readonly MIN_USERNAME_LENGTH = 3;
  readonly MIN_PASSWORD_LENGTH = 6;

  form: FormGroup;
  hidePassword = true;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(this.MIN_USERNAME_LENGTH),
          Validators.pattern(/^[a-zA-Z0-9_]+$/)
        ]
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(this.MIN_PASSWORD_LENGTH)
        ]
      ]
    });
  }

  get username() {
    return this.form.get('username');
  }

  get password() {
    return this.form.get('password');
  }

  iniciarSesion(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      this.toast.error('Por favor completa los campos requeridos.');
      return;
    }

    this.loading = true;

    const { username, password } = this.form.value;

    this.authService
      .login({
        username,
        password
      })
      .subscribe({
        next: (response) => {
          this.loading = false;
          const message = response.message || 'Login exitoso';
          this.toast.success(message);
          this.router.navigateByUrl('/');
        },
        error: (err) => {
          this.loading = false;
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al iniciar sesión. Intenta de nuevo.';
          this.toast.error(message);
        }
      });
  }
}
