import { ActivatedRoute } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';

import { Api } from '../../../api/api';
import { auth, Auth$Params } from '../../../api/functions';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  email = signal('');
  passwd = signal('');
  loading = signal(false);
  private readonly reason = inject(ActivatedRoute, { optional: true })?.snapshot.queryParamMap.get('reason');
  error = signal(this.reason === 'session_expired' ? 'Tu sesión venció. Vuelve a ingresar.' :
    this.reason === 'inactivity' ? 'Tu sesión se cerró por inactividad. Vuelve a ingresar.' : '');

  async onSubmit(): Promise<void> {
    if (!this.email().trim() || !this.passwd() || this.loading()) return;

    this.loading.set(true);
    this.error.set('');

    try {
      const params: Auth$Params = {
        body: { email: this.email().trim(), password: this.passwd() }
      };

      const raw = await this.api.invoke$Response(auth, params);
      const response = typeof raw.body === 'string' ? JSON.parse(raw.body) : raw.body as any;

      if (response.type !== 'success') {
        this.error.set(response.listMessage[0] ?? 'Error al iniciar sesión.');
        return;
      }

      this.authService.saveSession(response);
      sessionStorage.removeItem('lot_expiring_toast_shown');

      const routes: Record<string, string> = {
        'administrador': '/admin',
        'vendedor': '/seller',
        'quimico': '/quimico',
      };

      const roleKey = response.role?.toLowerCase().trim() ?? '';
      const route = routes[roleKey] ?? '/admin';
      this.router.navigate([route]);

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al iniciar sesión.';
      this.error.set(message);
    } finally {
      this.loading.set(false);
    }
  }
}