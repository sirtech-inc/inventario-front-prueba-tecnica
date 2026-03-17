import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'registro', loadComponent: () => import('./pages/registro/registro.component').then(m => m.RegistroComponent) },
  { path: 'productos', loadComponent: () => import('./pages/productos/productos-list.component').then(m => m.ProductosListComponent) },
  { path: 'productos/:id', loadComponent: () => import('./pages/productos/producto-form.component').then(m => m.ProductoFormComponent) },
  { path: '**', redirectTo: '' }
];
