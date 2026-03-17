import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserService, CreateUserPayload } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';

const ROL_ID_REGISTRO = 2;

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  readonly MIN_PASSWORD_LENGTH = 6;
  readonly MIN_FULLNAME_LENGTH = 2;
  readonly MIN_USERNAME_LENGTH = 3;

  form: FormGroup;
  hidePassword = true;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private toast: ToastService,
    private router: Router
  ) {
    this.form = this.fb.nonNullable.group({
      fullname: [
        '',
        [
          Validators.required,
          Validators.minLength(this.MIN_FULLNAME_LENGTH),
          Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
        ]
      ],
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

  get fullname() {
    return this.form.get('fullname');
  }

  get username() {
    return this.form.get('username');
  }

  get password() {
    return this.form.get('password');
  }

  registrar(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    const payload: CreateUserPayload = {
      fullname: this.form.value.fullname,
      username: this.form.value.username,
      password: this.form.value.password,
      rolId: ROL_ID_REGISTRO
    };

    this.userService.createUser(payload).subscribe({
      next: (response) => this.onRegistroSuccess(response.message),
      error: (err) => this.onRegistroError(err)
    });
  }

  private onRegistroSuccess(apiMessage: string | undefined): void {
    this.loading = false;
    this.form.reset();
    const message = apiMessage ?? 'Usuario creado con éxito. Ya puedes iniciar sesión.';
    this.toast.success(message);
    this.router.navigateByUrl('/login');
  }

  private onRegistroError(err: { error?: { message?: string; error?: string }; message?: string }): void {
    this.loading = false;
    const message =
      err.error?.message ??
      err.error?.error ??
      err.message ??
      'Error al registrar. Intenta de nuevo.';
    this.toast.error(message);
  }
}
