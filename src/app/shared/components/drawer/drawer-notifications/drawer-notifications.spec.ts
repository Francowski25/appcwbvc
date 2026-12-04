import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DrawerNotifications } from './drawer-notifications';
import { NotificationService } from '../../../../core/services/notification.service';
import { LayoutService } from '../../../../core/services/layout.service';
import { MockLayoutService, MockNotificationService } from '../../../utils/test-helpers';

describe('DrawerNotifications', () => {
  let mockNotificationService: MockNotificationService;
  let mockLayoutService: MockLayoutService;

  beforeEach(async () => {
    mockNotificationService = new MockNotificationService();
    mockLayoutService = new MockLayoutService();

    await TestBed.configureTestingModule({
      imports: [DrawerNotifications],
      providers: [
        provideRouter([]),
        { provide: NotificationService, useValue: mockNotificationService },
        { provide: LayoutService, useValue: mockLayoutService }
      ]
    }).compileComponents();
  });

  it('should create and load notifications when empty', () => {
    const fixture = TestBed.createComponent(DrawerNotifications);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect(mockNotificationService.cargarResumenLogin).toHaveBeenCalledWith(false);
  });

  it('should mark single and all notifications as read', () => {
    const fixture = TestBed.createComponent(DrawerNotifications);
    const comp = fixture.componentInstance;

    comp.onMarcarLeida({ idNotification: 'n1', isRead: false });
    expect(mockNotificationService.marcarComoLeida).toHaveBeenCalledWith('n1');

    comp.onMarcarTodas();
    expect(mockNotificationService.marcarTodasLeidas).toHaveBeenCalled();
  });
});
