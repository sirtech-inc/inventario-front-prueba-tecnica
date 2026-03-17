import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, finalize, of, switchMap, tap } from 'rxjs';
import { Product, ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-low-stock',
  standalone: true,
  imports: [
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './low-stock.component.html'
})
export class LowStockComponent {
  readonly displayedColumns = ['id', 'name', 'categorie', 'price', 'stock'];

  readonly data = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly downloading = signal(false);

  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly totalCount = signal(0);
  private readonly refreshTick = signal(0);

  readonly search = signal('');
  private readonly debouncedSearch = signal('');

  private readonly destroyRef = inject(DestroyRef);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);

  private readonly query = computed(() => ({
    page: this.pageIndex() + 1,
    take: this.pageSize(),
    search: this.debouncedSearch(),
    refresh: this.refreshTick()
  }));

  constructor() {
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
          this.productService.getLowStock(q.page, q.take, q.search).pipe(
            catchError((err) => {
              const message =
                err.error?.message ??
                err.error?.error ??
                err.message ??
                'Error al cargar stock bajo. Intenta de nuevo.';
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

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  descargarReporte(): void {
    if (this.downloading()) return;
    this.downloading.set(true);

    this.productService.downloadLowStockPdf().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.downloading.set(false))
    ).subscribe({
      next: (blob) => this.downloadBlob(blob, 'low-stock-products.pdf'),
      error: (err) => {
        const message =
          err.error?.message ??
          err.error?.error ??
          err.message ??
          'Error al descargar reporte. Intenta de nuevo.';
        this.toast.error(message);
      }
    });
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

