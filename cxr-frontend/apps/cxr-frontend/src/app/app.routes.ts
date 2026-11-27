import { Route } from '@angular/router';
import { Login } from '@org/login';
import { Register } from '@org/register';
import { Dashboard } from '@org/dashboard';
import { Homepage } from '@org/homepage';
import { authGuard, guestGuard } from '@org/data-access';
import { Results } from '@org/results';
import { NewReport } from '@org/new-report';
import { EditDiagnostic } from '@org/edit-diagnostic';
import { EditDetection } from '@org/edit-detection';
import { Exports } from '@org/exports';
import { PreviewReport } from '@org/preview';

export const appRoutes: Route[] = [
  { path: '', component: Homepage },
  { path: 'preview/:token', component: PreviewReport },
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'exports', component: Exports, canActivate: [authGuard] },
  { path: 'result/:id', component: Results, canActivate: [authGuard] },
  {
    path: 'result/:id/edit-diagnostic',
    component: EditDiagnostic,
    canActivate: [authGuard],
  },
  {
    path: 'result/:id/edit-detection',
    component: EditDetection,
    canActivate: [authGuard],
  },
  { path: 'new-report', component: NewReport, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
