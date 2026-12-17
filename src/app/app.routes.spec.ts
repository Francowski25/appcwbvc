import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';
import { Api } from './api/api';

@Component({ template: '' })
class LoginStub {}

describe('Rutas sin sesión', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes.map(route => route.path === 'login' ? { ...route, component: LoginStub } : route)),
        { provide: Api, useValue: {} },
      ],
    });
  });

  for (const path of ['/admin/notificaciones', '/seller/sales/history', '/ruta-desconocida']) {
    it('redirige a login desde ' + path, async () => {
      const router = TestBed.inject(Router);
      await router.navigateByUrl(path);
      expect(router.url).toBe('/login');
    });
  }

  it('rechaza un usuario almacenado sin token', async () => {
    const router = TestBed.inject(Router);
    TestBed.inject(AuthService).currentUser.set({ firstName: 'Ana', surName: 'Díaz', email: '', role: 'administrador' });
    await router.navigateByUrl('/admin/alertas');
    expect(router.url).toBe('/login');
  });
});
