import { inject, Injectable, signal } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Api } from '../../api/api';
import {
  notificationLoginSummary,
  notificationMarkRead
} from '../../api/functions';
import { AuthService } from './auth.service';
import { normalizeRole } from '../guard/role.guard';

const LOGIN_TOAST_SESSION_KEY = 'lot_expiring_toast_shown';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly api = inject(Api);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);

  notifications = signal<any[]>([]);
  unreadCount = signal<number>(0);
  expiringCount = signal<number>(0);
  expiredCount = signal<number>(0);
  lowStockCount = signal<number>(0);
  loading = signal<boolean>(false);

  isAdmin(): boolean {
    return normalizeRole(this.authService.currentUser()?.role) === 'administrador';
  }

  async cargarResumenLogin(showToastOnLogin = false): Promise<void> {
    if (!this.isAdmin()) {
      return;
    }

    this.loading.set(true);
    try {
      const raw: any = await this.api.invoke$Response(notificationLoginSummary);
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;

      if (data?.type !== 'success') {
        return;
      }

      const resumen = data.resumen ?? {};
      const expiring = Number(resumen.expiringCount ?? 0);
      const expired = Number(resumen.expiredCount ?? 0);
      const lowStock = Number(resumen.lowStockCount ?? 0);
      const unread = Number(resumen.unreadCount ?? 0);

      this.notifications.set(data.listNotifications ?? []);
      this.expiringCount.set(expiring);
      this.expiredCount.set(expired);
      this.lowStockCount.set(lowStock);
      this.unreadCount.set(unread);

      if (showToastOnLogin && sessionStorage.getItem(LOGIN_TOAST_SESSION_KEY) !== 'true') {
        if (expiring > 0 || expired > 0) {
          sessionStorage.setItem(LOGIN_TOAST_SESSION_KEY, 'true');
          const partes: string[] = [];
          if (expiring > 0) {
            partes.push(`${expiring} ${expiring === 1 ? 'lote próximo a vencer' : 'lotes próximos a vencer'} (30 días)`);
          }
          if (expired > 0) {
            partes.push(`${expired} ${expired === 1 ? 'lote vencido' : 'lotes vencidos'}`);
          }

          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso de vencimiento de lotes',
            detail: `Tienes ${partes.join(' y ')}. Revisa el módulo de Notificaciones o Lotes.`,
            life: 6500
          });
        }
      }
    } catch {
      // No bloquear la transición ni expulsar del shell Admin si falla la carga auxiliar
    } finally {
      this.loading.set(false);
    }
  }

  async marcarComoLeida(idNotification: string): Promise<boolean> {
    if (!this.isAdmin() || !idNotification) return false;

    try {
      const raw: any = await this.api.invoke$Response(notificationMarkRead, {
        body: { idNotification, markAll: false }
      });
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
      if (data?.type !== 'success') return false;

      let decremented = false;
      this.notifications.update(list =>
        list.map(n => {
          if (n.idNotification === idNotification && !n.isRead) {
            decremented = true;
            return { ...n, isRead: true };
          }
          return n;
        })
      );
      if (decremented) {
        this.unreadCount.update(c => Math.max(0, c - 1));
      }
      return true;
    } catch {
      return false;
    }
  }

  async marcarTodasLeidas(): Promise<boolean> {
    if (!this.isAdmin()) return false;

    try {
      const raw: any = await this.api.invoke$Response(notificationMarkRead, {
        body: { markAll: true }
      });
      const data = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body;
      if (data?.type !== 'success') return false;

      this.notifications.update(list => list.map(n => ({ ...n, isRead: true })));
      this.unreadCount.set(0);
      return true;
    } catch {
      return false;
    }
  }
}
