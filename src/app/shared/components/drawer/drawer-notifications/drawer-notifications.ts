import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../../../services/notification.service';
import { LayoutService } from '../../../../services/layout.service';

@Component({
  selector: 'app-drawer-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './drawer-notifications.html',
  styleUrl: './drawer-notifications.css',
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

  irAlHistorial(): void {
    this.layout.closeDrawer();
    void this.router.navigate(['/admin/notificaciones']);
  }

  formatIsoDate(dateStr?: string | null): string {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr || '';
    }
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }

  getIcon(type?: string): string {
    switch (type) {
      case 'VENCIDO':
        return 'pi pi-times-circle';
      case 'POR_VENCER':
        return 'pi pi-calendar-times';
      case 'STOCK_MINIMO':
        return 'pi pi-exclamation-triangle';
      default:
        return 'pi pi-bell';
    }
  }
}
