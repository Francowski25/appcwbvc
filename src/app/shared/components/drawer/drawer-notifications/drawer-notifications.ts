import { NotificationLink } from '../../notification-link/notification-link';
import { notificationBadge } from '../../../utils/notification-badge';
import { formatIsoDate } from '../../../utils/format-iso-date';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../../../core/services/notification.service';
import { LayoutService } from '../../../../core/services/layout.service';

@Component({
  selector: 'app-drawer-notifications',
  standalone: true,
  imports: [NotificationLink, CommonModule],
  templateUrl: './drawer-notifications.html',

})
export class DrawerNotifications implements OnInit {
  notificationService = inject(NotificationService);
  private readonly layout = inject(LayoutService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.notificationService.isAdmin() && this.notificationService.notifications().length === 0) {
      void this.notificationService.cargarResumenLogin(false);
    }
  }

  onMarcarLeida(notif: any): void {
    if (!notif?.isRead && notif?.idNotification) {
      void this.notificationService.marcarComoLeida(notif.idNotification);
    }
  }

  onMarcarTodas(): void {
    void this.notificationService.marcarTodasLeidas();
  }

  cerrarPanel(): void {
    this.layout.closeDrawer();
  }

  irAlHistorial(): void {
    this.layout.closeDrawer();
    void this.router.navigate(['/admin/notificaciones']);
  }

  readonly formatIsoDate = (value?: string | null) => formatIsoDate(value, '');

  readonly getBadge = notificationBadge;
}
