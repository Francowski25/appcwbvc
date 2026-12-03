import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { vi } from 'vitest';
import { roleGuard } from './role.guard';
import { AuthService } from '../../services/auth.service';
import { MockAuthService } from '../../shared/utils/test-helpers';

describe('roleGuard', () => {
  let mockAuthService: MockAuthService;
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  beforeEach(() => {
    mockAuthService = new MockAuthService();
    routerMock = { navigate: vi.fn() };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: routerMock }
      ]
    });
  });

  it('should allow access when role matches Administrador', () => {
    mockAuthService.currentUser.set({ role: 'administrador' });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(['administrador'])(dummyRoute, dummyState)
    );

    expect(result).toBe(true);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should redirect Vendedor to /seller when Administrador is required', () => {
    mockAuthService.currentUser.set({ role: 'Vendedor' });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(['administrador'])(dummyRoute, dummyState)
    );

    expect(result).toBe(false);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/seller']);
  });

  it('should logout when user has no role', () => {
    mockAuthService.currentUser.set({ email: 'sinrol@bvc.com' });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(['administrador'])(dummyRoute, dummyState)
    );

    expect(result).toBe(false);
    expect(mockAuthService.logout).toHaveBeenCalled();
  });
});
