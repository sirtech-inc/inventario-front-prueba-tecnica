import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpParams } from '@angular/common/http';
import { of } from 'rxjs';
import { ProductService, CreateProductPayload } from './product.service';

describe('ProductService (CRUD)', () => {
  let service: ProductService;
  let http: Pick<HttpClient, 'get' | 'post' | 'put' | 'delete'>;

  const API = 'https://localhost:44380/api/';

  beforeEach(() => {
    http = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    } as unknown as Pick<HttpClient, 'get' | 'post' | 'put' | 'delete'>;

    TestBed.configureTestingModule({
      providers: [
        ProductService,
        { provide: HttpClient, useValue: http },
      ],
    });

    service = TestBed.inject(ProductService);
  });

  it('getProducts debe llamar GET /Product con Page/Take', () => {
    (http.get as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ data: [], meta: { page: 1, totalCount: 0, totalPages: 0, currentPage: 0 } })
    );

    service.getProducts(1, 10).subscribe();

    expect(http.get).toHaveBeenCalled();
    const [url, options] = (http.get as unknown as ReturnType<typeof vi.fn>).mock.calls.at(-1) as [
      string,
      { params: HttpParams }
    ];

    expect(url).toBe(`${API}Product`);
    expect(options.params.get('Page')).toBe('1');
    expect(options.params.get('Take')).toBe('10');
    expect(options.params.get('filters')).toBeNull();
  });

  it('getProducts debe incluir filters=name:value cuando hay búsqueda', () => {
    (http.get as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ data: [], meta: { page: 1, totalCount: 0, totalPages: 0, currentPage: 0 } })
    );

    service.getProducts(2, 25, 'Producto').subscribe();

    const [, options] = (http.get as unknown as ReturnType<typeof vi.fn>).mock.calls.at(-1) as [
      string,
      { params: HttpParams }
    ];
    expect(options.params.get('Page')).toBe('2');
    expect(options.params.get('Take')).toBe('25');
    expect(options.params.get('filters')).toBe('name:Producto');
  });

  it('getProductById debe llamar GET /Product/{id}', () => {
    (http.get as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ id: 2, name: 'P', categorie: 'C', description: 'D', price: 1, stock: 2 })
    );

    service.getProductById(2).subscribe();

    expect(http.get).toHaveBeenCalledWith(`${API}Product/2`);
  });

  it('createProduct debe llamar POST /Product con payload', () => {
    const payload: CreateProductPayload = {
      name: 'Producto',
      description: 'Desc',
      price: 10,
      stock: 5,
      categorie: 'Cat',
    };

    (http.post as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ message: 'ok', success: true, data: { id: 1, ...payload } })
    );

    service.createProduct(payload).subscribe();

    expect(http.post).toHaveBeenCalledWith(`${API}Product`, payload);
  });

  it('updateProduct debe llamar PUT /Product/{id} con payload', () => {
    const payload: CreateProductPayload = {
      name: 'Producto',
      description: 'Desc',
      price: 10,
      stock: 5,
      categorie: 'Cat',
    };

    (http.put as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ message: 'ok', success: true, data: { id: 2, ...payload } })
    );

    service.updateProduct(2, payload).subscribe();

    expect(http.put).toHaveBeenCalledWith(`${API}Product/2`, payload);
  });

  it('deleteProduct debe llamar DELETE /Product/{id}', () => {
    (http.delete as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      of({ message: 'ok', success: true, data: null })
    );

    service.deleteProduct(3).subscribe();

    expect(http.delete).toHaveBeenCalledWith(`${API}Product/3`);
  });
});

