import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { LayoutService } from '../../../core/services/layout.service';
import { NotificationService } from '../../../core/services/notification.service';
import { DrawerNotifications } from './drawer-notifications/drawer-notifications';

@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [
    CommonModule,
    DrawerModule,
    DrawerNotifications
  ],
  templateUrl: './drawer.html',

})
export class Drawer {
  public layout = inject(LayoutService);
  public notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  get isVisible(): boolean {
    return this.layout.activeDrawer() !== null;
  }

  set isVisible(val: boolean) {
    if (!val) {
      this.layout.closeDrawer();
    }
  }

  marcarTodasLeidas(): void {
    void this.notificationService.marcarTodasLeidas();
  }

  irAlHistorialNotificaciones(): void {
    this.layout.closeDrawer();
    void this.router.navigate(['/admin/notificaciones']);
  }
}