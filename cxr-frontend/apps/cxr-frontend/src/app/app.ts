import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Toast, ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ResultAppHeader } from '@org/result-app-header';
import { filter } from 'rxjs/operators';
import { AppHeader } from '@org/app-header';

@Component({
  imports: [RouterModule, Toast, ToastModule, ResultAppHeader, AppHeader],
  providers: [MessageService],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'cxr-frontend';
  private router = inject(Router);
  protected showGuestHeader = signal(false);
  protected showHeader = signal(false);
  protected showResultHeader = signal(false);

  constructor() {
    this.updateHeaderVisibility(this.router.url);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateHeaderVisibility(event.urlAfterRedirects);
      });
  }

  private updateHeaderVisibility(url: string): void {
    const guestRoutes = ['/'];
    const appRoutes = ['/new-report', '/dashboard', '/exports'];
    this.showResultHeader.set(url.startsWith('/result'));
    this.showHeader.set(appRoutes.some((route) => url.startsWith(route)));
    this.showGuestHeader.set(guestRoutes.some((route) => url === route));
  }
}
