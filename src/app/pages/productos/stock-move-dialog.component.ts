import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

export type StockMoveType = 'increase' | 'decrease';

export interface StockMoveDialogData {
  productId: number;
  productName: string;
}

@Component({
  selector: 'app-stock-move-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './stock-move-dialog.component.html'
})
export class StockMoveDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<StockMoveDialogComponent>);
  readonly data = inject<StockMoveDialogData>(MAT_DIALOG_DATA);
  readonly loading = signal(false);

  readonly form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.nonNullable.group({
      typeMove: ['increase' as StockMoveType, [Validators.required]],
      quantity: [
        1,
        [
          Validators.required,
          Validators.min(1),
          Validators.pattern(/^\d+$/)
        ]
      ]
    });
  }

  get typeMove() {
    return this.form.get('typeMove');
  }

  get quantity() {
    return this.form.get('quantity');
  }

  cancelar(): void {
    this.dialogRef.close(null);
  }

  guardar(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close({
      quantity: Number(this.form.value.quantity),
      typeMove: this.form.value.typeMove
    });
  }
}

