import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideApiConfiguration } from './api/api-configuration';
import { environment } from './environments/environments'
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';
import { ConfirmationService, MessageService } from 'primeng/api';
import { authInterceptor } from './core/interceptor/auth.interceptor';

const MyCustomPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: 'var(--color-pink-50)',
            100: 'var(--color-pink-100)',
            200: 'var(--color-pink-200)',
            300: 'var(--color-pink-300)',
            400: 'var(--color-pink-400)',
            500: 'var(--color-pink-500)',
            600: 'var(--color-pink-600)',
            700: 'var(--color-pink-700)',
            800: 'var(--color-pink-800)',
            900: 'var(--color-pink-900)',
            950: 'var(--color-pink-950)'
        }
    }
});

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes),
        provideHttpClient(
            withInterceptors([authInterceptor])
        ),
        provideApiConfiguration(environment.urlBase),
        providePrimeNG({
            theme: {
                preset: MyCustomPreset,
                options: {
                    darkModeSelector: '.my-app-dark'
                }
            }
        }),
        MessageService,
        ConfirmationService
    ]
};