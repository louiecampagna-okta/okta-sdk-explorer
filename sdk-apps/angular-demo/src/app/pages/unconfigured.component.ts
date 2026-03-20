import { Component } from '@angular/core'

@Component({
  selector: 'app-unconfigured',
  standalone: true,
  template: `
    <div class="shell">
      <div class="card">
        <span class="badge">&#64;okta/okta-angular v7</span>
        <div style="text-align:center; padding: 20px 0 8px">
          <div class="status-dot yellow"></div>
          <p style="font-weight:600; color:#1e293b; margin-bottom:8px">Not configured yet</p>
          <p style="margin-bottom:0">Enter your Okta credentials in the portal to activate this demo.</p>
        </div>
      </div>
    </div>
  `,
})
export class UnconfiguredComponent {}
