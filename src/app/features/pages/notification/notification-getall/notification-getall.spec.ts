import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { NotificationGetall } from './notification-getall';
import { Api } from '../../../../api/api';
import { MessageService } from 'primeng/api';
import { NotificationService } from '../../../../core/services/notification.service';
import { MockApi, MockMessageService, MockNotificationService } from '../../../../shared/utils/test-helpers';

describe('NotificationGetall', () => {
  let component: NotificationGetall;
  let mockApi: MockApi;
  let mockMessageService: MockMessageService;
  let mockNotificationService: MockNotificationService;

  beforeEach(async () => {
    mockApi = new MockApi();
    mockMessageService = new MockMessageService();
    mockNotificationService = new MockNotificationService();

    mockApi.invoke$Response.mockResolvedValue({
      body: {
        type: 'success',
        resumen: { total: 2, unread: 1, porVencer: 1, vencidos: 1, stockMinimo: 0 },
        listNotifications: [
          { idNotification: 'n1', type: 'POR_VENCER', title: 'Próximo', isRead: false, referenceDate: '2026-12-02' },
          { idNotification: 'n2', type: 'VENCIDO', title: 'Vencido', isRead: true, referenceDate: '2026-12-02' }
        ]
      }
    });

    await TestBed.configureTestingModule({
      imports: [NotificationGetall],
      providers: [
        provideRouter([]),
        { provide: Api, useValue: mockApi },
        { provide: MessageService, useValue: mockMessageService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(NotificationGetall);
    component = fixture.componentInstance;
  });

  it('should load notifications and summary on init', async () => {
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(component.loading()).toBe(false);
    expect(component.notifications().length).toBe(2);
    expect(component.unreadCount()).toBe(1);
    expect(component.porVencerCount()).toBe(1);
  });

  it('should apply filters and mark notifications as read', async () => {
    component.onFiltersChange({
      query: 'lote',
      type: 'POR_VENCER',
      readState: 'UNREAD',
      dateFrom: '2026-12-01',
      dateTo: '2026-12-31'
    });
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(mockApi.invoke$Response).toHaveBeenCalled();

    await component.onMarkRead({ idNotification: 'n1' });
    expect(mockNotificationService.marcarComoLeida).toHaveBeenCalledWith('n1');

    await component.onMarkAllRead();
    expect(mockNotificationService.marcarTodasLeidas).toHaveBeenCalled();
  });
});
