import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { notEmployeeGuard } from './guards/not-employee.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'registro', loadComponent: () => import('./pages/registro/registro.component').then(m => m.RegistroComponent) },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('./layout/app-layout.component').then(m => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'productos', loadComponent: () => import('./pages/productos/productos-list.component').then(m => m.ProductosListComponent) },
      { path: 'productos/:id', canMatch: [notEmployeeGuard], loadComponent: () => import('./pages/productos/producto-form.component').then(m => m.ProductoFormComponent) },
      { path: 'stock-bajo', loadComponent: () => import('./pages/stock-bajo/low-stock.component').then(m => m.LowStockComponent) },
    ]
  },
  { path: '**', redirectTo: 'login' }
];
