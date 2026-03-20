import { Component, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { OktaAuthStateService } from '@okta/okta-angular'
import { OktaAuth } from '@okta/okta-auth-js'
import { map, filter } from 'rxjs/operators'
import { Observable } from 'rxjs'

const SKIP = new Set(['at_hash', 'nonce', 'ver', 'jti', 'idp'])

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shell" *ngIf="claims$ | async as claims; else loading">
      <div class="card">
        <span class="badge">&#64;okta/okta-angular v7</span>
        <div class="avatar">{{ initial(claims['name'] ?? claims['email'] ?? '?') }}</div>
        <h2>{{ claims['name'] }}</h2>
        <p class="email center">{{ claims['email'] }}</p>

        <div class="claims">
          <div class="claim-row" *ngFor="let pair of entries(claims)">
            <span class="claim-key">{{ pair[0] }}</span>
            <span class="claim-val">{{ pair[1] }}</span>
          </div>
        </div>

        <button class="btn-danger" (click)="logout()">Sign out</button>
      </div>
    </div>
    <ng-template #loading>
      <div class="shell"><div class="card"><p class="center">Loading…</p></div></div>
    </ng-template>
  `,
})
export class ProfileComponent {
  claims$: Observable<Record<string, unknown>> = this.authState.authState$.pipe(
    filter(s => !!(s.isAuthenticated && s.idToken)),
    map(s => {
      const all = s.idToken!.claims as Record<string, unknown>
      return Object.fromEntries(Object.entries(all).filter(([k]) => !SKIP.has(k)))
    }),
  )

  constructor(
    private authState: OktaAuthStateService,
    private oktaAuth: OktaAuth,
  ) {}

  initial(v: unknown): string {
    return String(v).charAt(0).toUpperCase()
  }

  entries(obj: Record<string, unknown>): [string, string][] {
    return Object.entries(obj).map(([k, v]) => [k, String(v)])
  }

  async logout() {
    await this.oktaAuth.signOut()
  }
}
