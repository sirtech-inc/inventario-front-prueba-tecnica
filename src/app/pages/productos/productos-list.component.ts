import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, finalize, of, switchMap, tap } from 'rxjs';
import { Product, ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';
import { StockMoveDialogComponent } from './stock-move-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-productos-list',
  standalone: true,
  imports: [
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './productos-list.component.html'
})
export class ProductosListComponent {
  private readonly auth = inject(AuthService);
  readonly isEmpleado = computed(() => this.auth.user()?.rol === 'Empleado');
  readonly displayedColumns = computed(() =>
    this.isEmpleado()
      ? ['id', 'name', 'categorie', 'price', 'stock']
      : ['id', 'name', 'categorie', 'price', 'stock', 'actions']
  );

  readonly data = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly pageIndex = signal(0); // 0-based (MatPaginator)
  readonly pageSize = signal(10);
  readonly totalCount = signal(0);
  private readonly refreshTick = signal(0);
  readonly search = signal('');
  private readonly debouncedSearch = signal('');

  private readonly destroyRef = inject(DestroyRef);
  private readonly query = computed(() => ({
    page: this.pageIndex() + 1, // API expects 1-based
    take: this.pageSize(),
    search: this.debouncedSearch(),
    refresh: this.refreshTick()
  }));

  constructor(
    private productService: ProductService,
    private toast: ToastService,
    private router: Router,
    private dialog: MatDialog
  ) {
    toObservable(this.search)
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((value) => {
        this.debouncedSearch.set(value);
        this.pageIndex.set(0);
      });

    toObservable(this.query)
      .pipe(
        distinctUntilChanged((a, b) =>
          a.page === b.page &&
          a.take === b.take &&
          a.search === b.search &&
          a.refresh === b.refresh
        ),
        tap(() => this.loading.set(true)),
        switchMap((q) =>
          this.productService.getProducts(q.page, q.take, q.search).pipe(
            catchError((err) => {
              const message =
                err.error?.message ??
                err.error?.error ??
                err.message ??
                'Error al cargar productos. Intenta de nuevo.';
              this.toast.error(message);
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((res) => {
        if (!res) return;
        this.data.set(res.data ?? []);
        this.totalCount.set(res.meta?.totalCount ?? (res.data?.length ?? 0));
      });
  }

  onSearch(value: string): void {
    this.search.set(value);
  }

  manejarStock(product: Product): void {
    const ref = this.dialog.open(StockMoveDialogComponent, {
      width: '420px',
      data: {
        productId: product.id,
        productName: product.name
      }
    });

    ref.afterClosed().subscribe((result: { quantity: number; typeMove: string } | null) => {
      if (!result) return;

      this.productService.moveStock(product.id, result).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Stock actualizado correctamente.');
          this.refresh();
        },
        error: (err) => {
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al actualizar stock. Intenta de nuevo.';
          this.toast.error(message);
        }
      });
    });
  }

  eliminarProducto(product: Product): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Eliminar producto',
        message: `¿Estás seguro que deseas eliminar "${product.name}"? Esta acción no se puede deshacer.`,
        cancelText: 'Cancelar',
        confirmText: 'Eliminar'
      }
    });

    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.productService.deleteProduct(product.id).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Producto eliminado correctamente.');
          this.refresh();
        },
        error: (err) => {
          const message =
            err.error?.message ??
            err.error?.error ??
            err.message ??
            'Error al eliminar el producto. Intenta de nuevo.';
          this.toast.error(message);
        }
      });
    });
  }

  private refresh(): void {
    this.refreshTick.update((v) => v + 1);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  nuevoProducto(): void {
    this.router.navigateByUrl('/productos/nuevo');
  }

  editarProducto(id: number): void {
    this.router.navigateByUrl(`/productos/${id}`);
  }
}

