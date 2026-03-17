import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export type ToastType = 'success' | 'error';

const DURATION_MS = 5000;
const PANEL_CLASS = {
  success: 'snackbar-success',
  error: 'snackbar-error'
} as const;

@Injectable({ providedIn: 'root' })
export class ToastService {
  constructor(private snackBar: MatSnackBar) {}

  success(message: string, durationMs = DURATION_MS): void {
    this.open(message, 'success', durationMs);
  }

  error(message: string, durationMs = DURATION_MS): void {
    this.open(message, 'error', durationMs);
  }

  private open(message: string, type: ToastType, durationMs: number): void {
    this.snackBar.open(message, '', {
      duration: durationMs,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: [PANEL_CLASS[type]]
    });
  }
}
