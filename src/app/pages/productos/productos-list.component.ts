import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, finalize, of, switchMap, tap } from 'rxjs';
import { Product, ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-productos-list',
  standalone: true,
  imports: [MatButtonModule, MatTableModule, MatPaginatorModule, MatProgressSpinnerModule],
  templateUrl: './productos-list.component.html'
})
export class ProductosListComponent {
  readonly displayedColumns = ['id', 'name', 'categorie', 'price', 'stock', 'actions'];

  readonly data = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly pageIndex = signal(0); // 0-based (MatPaginator)
  readonly pageSize = signal(10);
  readonly totalCount = signal(0);

  private readonly destroyRef = inject(DestroyRef);
  private readonly query = computed(() => ({
    page: this.pageIndex() + 1, // API expects 1-based
    take: this.pageSize()
  }));

  constructor(
    private productService: ProductService,
    private toast: ToastService,
    private router: Router
  ) {
    toObservable(this.query)
      .pipe(
        distinctUntilChanged((a, b) => a.page === b.page && a.take === b.take),
        tap(() => this.loading.set(true)),
        switchMap((q) =>
          this.productService.getProducts(q.page, q.take).pipe(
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

