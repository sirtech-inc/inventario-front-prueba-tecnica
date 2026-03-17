import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const notEmployeeGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const role = auth.user()?.rol;
  const isEmployee = role === 'Empleado';

  if (!isEmployee) {
    return true;
  }

  return router.parseUrl('/productos');
};

