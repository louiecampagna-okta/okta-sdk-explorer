import { Component, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Router } from '@angular/router'
import { OktaAuth } from '@okta/okta-auth-js'

@Component({
  selector: 'app-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="shell">
      <div class="card">
        <span class="badge">&#64;okta/okta-angular v7</span>

        <div *ngIf="!error" style="text-align:center; padding: 20px 0 8px">
          <div class="spinner"></div>
          <p style="font-weight:600; color:#1e293b; margin-top:16px">Completing sign-in…</p>
        </div>

        <div *ngIf="error" style="text-align:center; padding: 20px 0 8px">
          <div class="status-dot" style="background:#ef4444; box-shadow:0 0 0 4px #ef444433"></div>
          <p style="font-weight:600; color:#1e293b; margin-bottom:8px">Sign-in failed</p>
          <p style="font-family:monospace; font-size:12px; color:#ef4444;
                     background:#fef2f2; border:1px solid #fecaca; border-radius:8px;
                     padding:10px; text-align:left; word-break:break-all">
            {{ error }}
          </p>
          <button class="btn-primary" style="margin-top:16px" (click)="goHome()">
            Back to demo
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .spinner {
      width: 32px; height: 32px; border-radius: 50%;
      border: 3px solid #e2e8f0; border-top-color: #007dc1;
      animation: spin 0.8s linear infinite; margin: 0 auto;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class CallbackComponent implements OnInit {
  error: string | null = null

  constructor(private oktaAuth: OktaAuth, private router: Router) {}

  async ngOnInit() {
    try {
      await this.oktaAuth.handleLoginRedirect()
      const uri = this.oktaAuth.getOriginalUri() || '/'
      this.oktaAuth.removeOriginalUri()
      await this.router.navigateByUrl(uri)
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : String(err)
    }
  }

  goHome() {
    this.router.navigate(['/'])
  }
}
