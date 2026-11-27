import {
  APP_INITIALIZER,
  ApplicationConfig,
  inject,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import MyPreset from './themePreset';
import { MessageService } from 'primeng/api';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { AuthorizationService } from '@org/data-access';
import { catchError, of, tap } from 'rxjs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes),
    {
      provide: APP_INITIALIZER,
      useFactory: () => {
        const auth = inject(AuthorizationService);
        return () =>
          auth.info().pipe(
            tap((user) => auth.currentUser.set(user)),
            catchError(() => of(null)),
          );
      },
      multi: true,
    },
    provideAnimationsAsync(),
    MessageService,
    provideHttpClient(withFetch()),
    providePrimeNG({
      theme: {
        preset: MyPreset,
      },
    }),
  ],
};
