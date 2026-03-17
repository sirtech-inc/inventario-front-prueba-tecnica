import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ProductService, CreateProductPayload } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './producto-form.component.html'
})
export class ProductoFormComponent {
  form: FormGroup;
  readonly loading = signal(false);
  readonly productLoading = signal(false);

  private readonly destroyRef = inject(DestroyRef);
  private readonly isNuevo: boolean;
  private readonly productId: number | null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const rawId = this.route.snapshot.paramMap.get('id') ?? 'nuevo';
    this.isNuevo = rawId === 'nuevo';
    this.productId = this.isNuevo ? null : Number(rawId);

    this.form = this.fb.nonNullable.group({
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],
      categorie: [
        '',
        [
          Validators.required,
          Validators.minLength(2)
        ]
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(5)
        ]
      ],
      price: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],
      stock: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ]
    });

    if (!this.isNuevo) {
      if (!Number.isFinite(this.productId) || (this.productId ?? 0) <= 0) {
        this.toast.error('ID de producto inválido.');
        this.router.navigateByUrl('/productos');
        return;
      }

      this.cargarProducto(this.productId!);
    }
  }

  get name() {
    return this.form.get('name');
  }

  get description() {
    return this.form.get('description');
  }

  get categorie() {
    return this.form.get('categorie');
  }

  get price() {
    return this.form.get('price');
  }

  get stock() {
    return this.form.get('stock');
  }

  guardar(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      this.toast.error('Por favor completa correctamente el formulario.');
      return;
    }

    const payload: CreateProductPayload = {
      name: this.form.value.name,
      categorie: this.form.value.categorie,
      description: this.form.value.description,
      price: Number(this.form.value.price),
      stock: Number(this.form.value.stock)
    };

    if (this.isNuevo) {
      this.crearProducto(payload);
      return;
    }

    if (!this.productId || !Number.isFinite(this.productId) || this.productId <= 0) {
      this.toast.error('ID de producto inválido.');
      return;
    }

    this.actualizarProducto(this.productId, payload);
  }

  private cargarProducto(id: number): void {
    if (this.productLoading()) return;
    this.productLoading.set(true);

    this.productService
      .getProductById(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.productLoading.set(false))
      )
      .subscribe({
        next: (product) => {
          this.form.patchValue({
            name: product.name ?? '',
            categorie: product.categorie ?? '',
            description: product.description ?? '',
            price: product.price ?? 0,
            stock: product.stock ?? 0
          });
        },
        error: (err) => {
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al cargar el producto.';
          this.toast.error(message);
          this.router.navigateByUrl('/productos');
        }
      });
  }

  private crearProducto(payload: CreateProductPayload): void {
    this.loading.set(true);

    this.productService
      .createProduct(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (response) => {
          const message = response.message || 'Producto creado correctamente.';
          this.toast.success(message);
          this.router.navigateByUrl('/productos');
        },
        error: (err) => {
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al crear el producto. Intenta de nuevo.';
          this.toast.error(message);
        }
      });
  }

  private actualizarProducto(id: number, payload: CreateProductPayload): void {
    this.loading.set(true);

    this.productService
      .updateProduct(id, payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (response) => {
          const message = response.message || 'Producto actualizado correctamente.';
          this.toast.success(message);
          this.router.navigateByUrl('/productos');
        },
        error: (err) => {
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al actualizar el producto. Intenta de nuevo.';
          this.toast.error(message);
        }
      });
  }
}

