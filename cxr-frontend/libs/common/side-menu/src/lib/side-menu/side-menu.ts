import { Component, computed, inject, model } from '@angular/core';
import { Avatar } from 'primeng/avatar';
import { Drawer } from 'primeng/drawer';
import { Button } from 'primeng/button';
import { AuthorizationService } from '@org/data-access';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLayoutDashboard, LucideLogOut, LucideWaypoints } from '@lucide/angular';

@Component({
  selector: 'lib-side-menu',
  imports: [Avatar, Drawer, Button, LucideLogOut, LucideLayoutDashboard, LucideWaypoints, RouterLink, RouterLinkActive],
  templateUrl: './side-menu.html',
  styleUrl: './side-menu.scss',
})
export class SideMenu {
  private router = inject(Router);
  private authorizationService = inject(AuthorizationService);

  readonly firstName = computed(() => this.authorizationService.currentUser()?.firstName ?? '');
  readonly lastName = computed(() => this.authorizationService.currentUser()?.lastName ?? '');
  readonly email = computed(() => this.authorizationService.currentUser()?.email ?? '');

  visible = model<boolean>(false);

  logout() {
    this.authorizationService.logout().subscribe(() => this.router.navigate(['/']));
  }
}
