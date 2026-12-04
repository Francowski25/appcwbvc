import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';
import { Api } from '../../api/api';
import { AuthService } from './auth.service';
import { MessageService } from 'primeng/api';
import { MockApi, MockAuthService, MockMessageService } from '../../shared/utils/test-helpers';

describe('NotificationService', () => {
  let service: NotificationService;
  let mockApi: MockApi;
  let mockAuthService: MockAuthService;
  let mockMessageService: MockMessageService;

  beforeEach(() => {
    sessionStorage.clear();
    mockApi = new MockApi();
    mockAuthService = new MockAuthService();
    mockMessageService = new MockMessageService();

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: Api, useValue: mockApi },
        { provide: AuthService, useValue: mockAuthService },
        { provide: MessageService, useValue: mockMessageService }
      ]
    });

    service = TestBed.inject(NotificationService);
  });

  it('should skip API call when user is not Administrador', async () => {
    mockAuthService.currentUser.set({ role: 'Vendedor' });

    await service.cargarResumenLogin(true);

    expect(mockApi.invoke$Response).not.toHaveBeenCalled();
    expect(mockMessageService.add).not.toHaveBeenCalled();
  });

  it('should load summary and show toast once for Administrador', async () => {
    mockAuthService.currentUser.set({ role: 'administrador' });
    mockApi.invoke$Response.mockResolvedValue({
      body: {
        type: 'success',
        resumen: { expiringCount: 2, expiredCount: 1, lowStockCount: 3, unreadCount: 4 },
        listNotifications: [{ idNotification: 'n1', title: 'Lote por vencer', isRead: false }]
      }
    });

    await service.cargarResumenLogin(true);

    expect(service.unreadCount()).toBe(4);
    expect(service.expiringCount()).toBe(2);
    expect(mockMessageService.add).toHaveBeenCalledTimes(1);

    await service.cargarResumenLogin(true);
    expect(mockMessageService.add).toHaveBeenCalledTimes(1);
  });

  it('should mark single notification and all notifications as read', async () => {
    mockAuthService.currentUser.set({ role: 'administrador' });
    service.notifications.set([
      { idNotification: 'n1', isRead: false },
      { idNotification: 'n2', isRead: false }
    ]);
    service.unreadCount.set(2);
    mockApi.invoke$Response.mockResolvedValue({ body: { type: 'success' } });

    const okOne = await service.marcarComoLeida('n1');
    expect(okOne).toBe(true);
    expect(service.unreadCount()).toBe(1);

    const okAll = await service.marcarTodasLeidas();
    expect(okAll).toBe(true);
    expect(service.unreadCount()).toBe(0);
    expect(service.notifications().every(n => n.isRead)).toBe(true);
  });
});
