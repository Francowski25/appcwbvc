import { Routes } from '@angular/router';
import { CanActivateFn, Router } from '@angular/router';
import { roleGuard } from './core/guard/role.guard';
import { AuthService } from './core/services/auth.service';
import { Login } from './features/auth/login/login';
import { inject } from '@angular/core';

const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const auth = inject(AuthService);
  return auth.currentUser() && auth.getToken() ? true : router.createUrlTree(['/login']);
};

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin').then(module => module.Admin),
    canActivateChild: [authGuard],
    canActivate: [authGuard, roleGuard(['administrador'])],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard').then(module => module.Dashboard) },
      {
        path: 'productos', children: [
          { path: '', redirectTo: 'lista', pathMatch: 'full' },
          { path: 'lista', loadComponent: () => import('./features/pages/product/product-getall/product-getall').then(module => module.ProductGetall) }
        ]
      },
      {
        path: 'usuarios', children: [
          { path: '', redirectTo: 'lista', pathMatch: 'full' },
          { path: 'lista', loadComponent: () => import('./features/pages/user/user-getall/users-getall').then(module => module.UsersGetall) },
          { path: 'roles-permisos', loadComponent: () => import('./features/pages/user/roles-permissions/roles-permissions').then(module => module.RolesPermissions) },
        ]
      },
      {
        path: 'inventory',
        children: [
          { path: '', redirectTo: 'current-stock', pathMatch: 'full' },
          { path: 'current-stock', loadComponent: () => import('./features/pages/inventory/current-stock/current-stock').then(module => module.CurrentStock) },
          { path: 'lots', loadComponent: () => import('./features/pages/lot/lot-getall/lot-getall').then(module => module.LotGetall), canActivate: [roleGuard(['administrador'])] },
          { path: 'movements', loadComponent: () => import('./features/pages/inventory/movements/movements').then(module => module.Movements) }
        ]
      },
      {
        path: 'purchases',
        children: [
          { path: '', redirectTo: 'historial', pathMatch: 'full' },
          { path: 'historial', loadComponent: () => import('./features/pages/purchases/purchase-getall/purchase-getall').then(module => module.PurchaseGetall) },
          { path: 'proveedor', loadComponent: () => import('./features/pages/supplier/supplier-getall/supplier-getall').then(module => module.SupplierGetall) },
        ]
      },
      {
        path: 'ventas',
        children: [
          { path: '', redirectTo: 'nueva', pathMatch: 'full' },
          { path: 'nueva', loadComponent: () => import('./features/pages/sales/sales-new/sales-new').then(module => module.SalesNew) },
          { path: 'historial', loadComponent: () => import('./features/pages/sales/sales-getall/sales-getall').then(module => module.SalesGetall) }
        ]
      },
      {
        path: 'clientes',
        children: [
          { path: '', loadComponent: () => import('./features/pages/customer/customer-getall/customer-getall').then(module => module.CustomerGetall) },
        ]
      },
      {
        path: 'reports',
        children: [
          { path: '', redirectTo: 'sales', pathMatch: 'full' },
          { path: 'sales', loadComponent: () => import('./features/pages/reports/report-sales/report-sales').then(module => module.ReportSales) },
          { path: 'inventory', loadComponent: () => import('./features/pages/reports/report-inventory/report-inventory').then(module => module.ReportInventory) },
          { path: 'purchases', loadComponent: () => import('./features/pages/reports/report-purchases/report-purchases').then(module => module.ReportPurchases) },
          { path: 'customers', loadComponent: () => import('./features/pages/reports/report-customers/report-customers').then(module => module.ReportCustomers) },
        ]
      },
      { path: 'categoria', loadComponent: () => import('./features/pages/category/category-getall/category-getall').then(module => module.CategoryGetall) },
      { path: 'laboratorio', loadComponent: () => import('./features/pages/laboratory/laboratory-getall/laboratory-getall').then(module => module.LaboratoryGetall) },
      { path: 'profile', loadComponent: () => import('./features/admin/profile/profile').then(module => module.Profile) },
      { path: 'almacen', loadComponent: () => import('./features/pages/inventory/warehouse/warehouse').then(module => module.Warehouse) },
      { path: 'alertas', loadComponent: () => import('./features/pages/inventory/current-stock/current-stock').then(module => module.CurrentStock) },
      { path: 'notificaciones', loadComponent: () => import('./features/pages/notification/notification-getall/notification-getall').then(module => module.NotificationGetall), canActivate: [roleGuard(['administrador'])] },
      { path: 'ayuda', loadComponent: () => import('./features/pages/help/help-admin/help-admin').then(module => module.HelpAdmin) }
    ]
  },
  {
    path: 'seller',
    loadComponent: () => import('./features/seller/seller').then(module => module.Seller),
    canActivateChild: [authGuard],
    canActivate: [authGuard, roleGuard(['vendedor', 'quimico'])],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/seller/seller-dashboard/seller-dashboard').then(module => module.SellerDashboard), canActivate: [roleGuard(['vendedor'])] },
      { path: 'sales/new', loadComponent: () => import('./features/pages/sales/sales-new/sales-new').then(module => module.SalesNew), canActivate: [roleGuard(['vendedor'])] },
      { path: 'sales/history', loadComponent: () => import('./features/pages/sales/sales-getall/sales-getall').then(module => module.SalesGetall), canActivate: [roleGuard(['vendedor'])] },
      { path: 'customers', loadComponent: () => import('./features/pages/customer/customer-getall/customer-getall').then(module => module.CustomerGetall), canActivate: [roleGuard(['vendedor'])] },
      { path: 'help', loadComponent: () => import('./features/pages/help/help-seller/help-seller').then(module => module.HelpSeller) },
      { path: 'inventory/current-stock', loadComponent: () => import('./features/pages/inventory/current-stock/current-stock').then(module => module.CurrentStock) },
      { path: 'profile', loadComponent: () => import('./features/admin/profile/profile').then(module => module.Profile) },
    ]
  },
  { path: 'quimico', redirectTo: 'seller/inventory/current-stock', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];