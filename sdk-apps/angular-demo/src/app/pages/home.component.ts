import { Component, OnInit, Inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { OktaAuthStateService } from '@okta/okta-angular'
import { OktaAuth } from '@okta/okta-auth-js'
import { filter, take } from 'rxjs/operators'
import { OKTA_IS_CONFIGURED } from '../tokens'

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shell">
      <div class="card">
        <span class="badge">&#64;okta/okta-angular v7</span>

        <ng-container *ngIf="isConfigured; else notConfigured">
          <h1>Angular SDK Demo</h1>
          <p>
            Uses <code>OktaAuthModule</code>, <code>OktaAuthStateService</code>,
            and <code>OktaAuthGuard</code> with standalone components (Angular 17).
          </p>
          <button class="btn-primary" (click)="login()">Sign in with Okta</button>
        </ng-container>

        <ng-template #notConfigured>
          <div style="text-align:center; padding: 20px 0 8px">
            <div class="status-dot yellow"></div>
            <p style="font-weight:600; color:#1e293b; margin-bottom:8px">
              Not configured yet
            </p>
            <p style="margin-bottom:0">
              Enter your Okta credentials in the portal to activate this demo.
            </p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
})
export class HomeComponent implements OnInit {
  isConfigured: boolean

  constructor(
    private authState: OktaAuthStateService,
    private oktaAuth: OktaAuth,
    private router: Router,
    @Inject(OKTA_IS_CONFIGURED) isConfiguredValue: boolean,
  ) {
    this.isConfigured = isConfiguredValue
  }

  ngOnInit() {
    if (!this.isConfigured) return
    // Redirect to /profile if already signed in
    this.authState.authState$
      .pipe(filter(s => s !== null && s !== undefined), take(1))
      .subscribe(s => {
        if (s.isAuthenticated) this.router.navigate(['/profile'])
      })
  }

  async login() {
    await this.oktaAuth.signInWithRedirect({ originalUri: '/profile' })
  }
}
