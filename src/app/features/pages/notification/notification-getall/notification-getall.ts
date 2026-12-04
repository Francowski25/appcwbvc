import { SectionHeading } from '../../../../shared/components/section-heading/section-heading';
import { CollapsibleSummary } from '../../../../shared/components/collapsible-summary/collapsible-summary';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Api } from '../../../../api/api';
import { notificationGetall } from '../../../../api/functions';
import { NotificationService } from '../../../../core/services/notification.service';
import { NotificationKpi } from '../notification-kpi/notification-kpi';
import { NotificationFilterState, NotificationSidebar } from '../notification-sidebar/notification-sidebar';
import { NotificationTable } from '../notification-table/notification-table';

@Component({
  selector: 'app-notification-getall',
  standalone: true,
  imports: [SectionHeading, CollapsibleSummary, NotificationKpi, NotificationSidebar, NotificationTable],
  templateUrl: './notification-getall.html',
})
export class NotificationGetall implements OnInit {
  private readonly api = inject(Api);
  private readonly messageService = inject(MessageService);
  readonly notificationService = inject(NotificationService);

  notifications = signal<any[]>([]);
  resumen = signal<any>({});
  loading = signal<boolean>(true);
  error = signal<string>('');

  activeFilters = signal<NotificationFilterState>({
    query: '',
    type: '',
    readState: 'ALL',
    dateFrom: '',
    dateTo: ''
  });

  totalCount = computed(() => Number(this.resumen().total ?? this.notifications().length));
  unreadCount = computed(() => Number(this.resumen().unread ?? this.notifications().filter(n => !n.isRead).length));
  porVencerCount = computed(() => Number(this.resumen().porVencer ?? 0));
  vencidasCount = computed(() => Number(this.resumen().vencidos ?? 0));
  stockMinimoCount = computed(() => Number(this.resumen().stockMinimo ?? 0));

  ngOnInit(): void {
    this.loadNotifications();
  }

  onFiltersChange(filters: NotificationFilterState): void {
    this.activeFilters.set(filters);
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading.set(true);
    this.error.set('');

    const f = this.activeFilters();
    const isRead = f.readState === 'ALL' ? null : f.readState === 'READ';

    this.api.invoke$Response(notificationGetall, {
      body: {
        type: f.type || undefined,
        isRead,
        dateFrom: f.dateFrom || undefined,
        dateTo: f.dateTo || undefined,
        query: f.query || undefined
      }
    }).then((raw: any) => {
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
      if (data.type !== 'success') {
        this.error.set(data.listMessage?.[0] ?? 'Error al cargar notificaciones.');
        return;
      }

      this.notifications.set(data.listNotifications ?? []);
      this.resumen.set(data.resumen ?? {});
      if (data.resumen?.unread !== undefined) {
        this.notificationService.unreadCount.set(Number(data.resumen.unread));
      }
    }).catch(() => {
      this.error.set('Error al cargar notificaciones.');
    }).finally(() => {
      this.loading.set(false);
    });
  }

  async onMarkRead(notif: any): Promise<void> {
    if (!notif?.idNotification) return;
    const ok = await this.notificationService.marcarComoLeida(notif.idNotification);
    if (ok) {
      this.messageService.add({
        severity: 'success',
        summary: 'Notificación actualizada',
        detail: 'Notificación marcada como leída.',
        life: 3000
      });
      this.loadNotifications();
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo marcar la notificación.',
        life: 4000
      });
    }
  }

  async onMarkAllRead(): Promise<void> {
    const ok = await this.notificationService.marcarTodasLeidas();
    if (ok) {
      this.messageService.add({
        severity: 'success',
        summary: 'Notificaciones leídas',
        detail: 'Todas las notificaciones fueron marcadas como leídas.',
        life: 3000
      });
      this.loadNotifications();
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron actualizar las notificaciones.',
        life: 4000
      });
    }
  }
}
