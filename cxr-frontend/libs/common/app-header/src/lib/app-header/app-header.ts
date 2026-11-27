import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Button, ButtonLabel } from 'primeng/button';
import { LucideLogIn, LucideMenu, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { AuthorizationService } from '@org/data-access';
import { Toolbar } from 'primeng/toolbar';
import { SideMenu } from '@org/side-menu';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'lib-app-header',
  imports: [
    Button,
    ButtonLabel,
    LucideLogIn,
    RouterLink,
    Toolbar,
    LucideMenu,
    SideMenu,
    LucideTrash2,
    LucidePlus,
    DatePipe,
  ],
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
})
export class AppHeader {
  protected authorizationService = inject(AuthorizationService);
  private router = inject(Router);

  readonly isSideVisible = signal(false);
  readonly url = signal(this.router.url);

  readonly today = new Date();

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e: any) => this.url.set(e.urlAfterRedirects));
  }

  setVisible() {
    this.isSideVisible.set(true);
  }
}
