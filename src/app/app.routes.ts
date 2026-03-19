import { Routes } from '@angular/router';
import { PublicLayout } from './layouts/public-layout/public-layout';
import { Login } from './pages/public/login/login';
import { Register } from './pages/public/register/register';
import { ArquitectProfile } from './pages/private/arquitect-profile/arquitect-profile';
import { Billing } from './pages/private/billing/billing';
import { Projects } from './pages/private/projects/projects';
import { Quotation } from './pages/private/quotation/quotation';
import { authGuard } from './guards/auth-guard';
import { guestGuard } from './guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: 'login', component: Login, canActivate: [guestGuard] },
      { path: 'register', component: Register, canActivate: [guestGuard] },
    ]
  },

  { path: 'profile', component: ArquitectProfile, canActivate: [authGuard] },
  { path: 'billing', component: Billing, canActivate: [authGuard] },
  { path: 'project', component: Projects, canActivate: [authGuard] },
  { path: 'requestedQuotes', component: Quotation, canActivate: [authGuard] },

  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
