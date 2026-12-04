import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Drawer } from './drawer';
import { LayoutService } from '../../../core/services/layout.service';
import { NotificationService } from '../../../core/services/notification.service';
import { MockLayoutService, MockNotificationService } from '../../utils/test-helpers';
import { vi } from 'vitest';

describe('Drawer', () => {
  let component: Drawer;
  let mockLayoutService: MockLayoutService;
  let mockNotificationService: MockNotificationService;

  beforeEach(async () => {
    mockLayoutService = new MockLayoutService();
    mockNotificationService = new MockNotificationService();

    await TestBed.configureTestingModule({
      imports: [Drawer],
      providers: [
        provideRouter([]),
        { provide: LayoutService, useValue: mockLayoutService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(Drawer);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute isVisible based on activeDrawer', () => {
    mockLayoutService.activeDrawer.set(null);
    expect(component.isVisible).toBe(false);

    mockLayoutService.activeDrawer.set('notifications');
    expect(component.isVisible).toBe(true);
  });

  it('should close drawer when setting isVisible to false', () => {
    component.isVisible = false;
    expect(mockLayoutService.closeDrawer).toHaveBeenCalled();
  });

  it('should not close drawer when setting isVisible to true', () => {
    component.isVisible = true;
    expect(mockLayoutService.closeDrawer).not.toHaveBeenCalled();
  });
});
