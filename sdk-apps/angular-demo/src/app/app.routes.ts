import { Routes } from '@angular/router'
import { OktaAuthGuard } from '@okta/okta-angular'
import { HomeComponent } from './pages/home.component'
import { ProfileComponent } from './pages/profile.component'
import { CallbackComponent } from './pages/callback.component'
import { UnconfiguredComponent } from './pages/unconfigured.component'

export const routes: Routes = [
  { path: '',               component: HomeComponent },
  { path: 'login/callback', component: CallbackComponent },
  { path: 'profile',        component: ProfileComponent, canActivate: [OktaAuthGuard] },
  { path: 'unconfigured',   component: UnconfiguredComponent },
  { path: '**',             redirectTo: '' },
]
