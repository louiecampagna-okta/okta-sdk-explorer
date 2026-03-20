import { bootstrapApplication } from '@angular/platform-browser'
import { importProvidersFrom } from '@angular/core'
import { provideRouter } from '@angular/router'
import { OktaAuthModule, OKTA_CONFIG } from '@okta/okta-angular'
import { OktaAuth } from '@okta/okta-auth-js'
import { AppComponent } from './app/app.component'
import { routes } from './app/app.routes'
import { OKTA_IS_CONFIGURED } from './app/tokens'

const CONFIG_URL = 'http://localhost:3099'

interface OktaCfg {
  oktaDomain?: string
  issuer?: string
  clientId?: string
  redirectUri?: string
  scopes?: string[]
}

async function bootstrap() {
  // Fetch config BEFORE bootstrapping so Angular DI receives real values.
  // Using APP_INITIALIZER doesn't work because Angular resolves provider
  // factories (including OKTA_CONFIG) before initializers run.
  const SDK_ID = 'okta-angular'
  let cfg: OktaCfg = {}
  try {
    cfg = await fetch(`${CONFIG_URL}/config/${SDK_ID}`).then(r => r.json())
  } catch { /* config server not running — stay unconfigured */ }

  const isConfigured = !!(cfg.oktaDomain && cfg.clientId)

  // Always create an OktaAuth instance so Angular DI is always satisfied.
  // Components check OKTA_IS_CONFIGURED before using it.
  const oktaAuth = new OktaAuth(
    isConfigured
      ? {
          issuer:      cfg.issuer ?? `https://${cfg.oktaDomain}/oauth2/default`,
          clientId:    cfg.clientId!,
          // Always use this app's own origin — the shared config's redirectUri
          // belongs to the portal (port 5173) and must not be used here.
          redirectUri: `${window.location.origin}/login/callback`,
          scopes:      cfg.scopes ?? ['openid', 'profile', 'email'],
          pkce:        true,
          tokenManager: { autoRenew: true },
        }
      : {
          // Placeholder so DI resolves without errors when unconfigured
          issuer:   'https://placeholder.okta.com/oauth2/default',
          clientId: 'placeholder',
        }
  )

  await bootstrapApplication(AppComponent, {
    providers: [
      provideRouter(routes),
      importProvidersFrom(OktaAuthModule),
      // Provide the OKTA_CONFIG token that OktaAuthModule reads internally
      { provide: OKTA_CONFIG, useValue: { oktaAuth } },
      // Explicitly provide OktaAuth for direct constructor injection.
      // importProvidersFrom(OktaAuthModule) alone does NOT register OktaAuth
      // unless OktaAuthModule.forRoot() is used; we bypass that here.
      { provide: OktaAuth, useValue: oktaAuth },
      { provide: OKTA_IS_CONFIGURED, useValue: isConfigured },
    ],
  })

  // Reload page when config changes so OktaAuth reinitialises with new values
  let first = true
  const es = new EventSource(`${CONFIG_URL}/config/stream`)
  es.onmessage = () => {
    if (first) { first = false; return }
    window.location.reload()
  }
}

bootstrap().catch(console.error)
