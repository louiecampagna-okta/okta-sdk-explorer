import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import OktaVue, { LoginCallback, navigationGuard } from '@okta/okta-vue'
import { OktaAuth } from '@okta/okta-auth-js'
import App from './App.vue'
import Home from './pages/Home.vue'
import Profile from './pages/Profile.vue'
import Unconfigured from './pages/Unconfigured.vue'

const CONFIG_URL = 'http://localhost:3099'

const SDK_ID = 'okta-vue'

async function loadConfig(): Promise<Record<string, string>> {
  try { return await fetch(`${CONFIG_URL}/config/${SDK_ID}`).then(r => r.json()) }
  catch { return {} }
}

async function bootstrap() {
  const cfg = await loadConfig()
  const isConfigured = !!(cfg.oktaDomain && cfg.clientId)

  // Expose to components via a global
  ;(window as any).__oktaConfigured = isConfigured

  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', component: isConfigured ? Home : Unconfigured },
      { path: '/login/callback', component: LoginCallback },
      { path: '/profile', component: Profile, meta: { requiresAuth: isConfigured } },
      { path: '/unconfigured', component: Unconfigured },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })

  if (isConfigured) {
    router.beforeEach(navigationGuard)
  }

  const app = createApp(App)
  app.use(router)

  if (isConfigured) {
    const oktaAuth = new OktaAuth({
      issuer: cfg.issuer ?? `https://${cfg.oktaDomain}/oauth2/default`,
      clientId: cfg.clientId,
      redirectUri: window.location.origin + '/login/callback',
      scopes: (cfg.scopes as unknown as string[]) ?? ['openid', 'profile', 'email'],
      pkce: true,
      tokenManager: { autoRenew: true },
    })
    app.use(OktaVue, { oktaAuth })
  }

  app.mount('#app')

  // Listen for config changes — reload so OktaAuth reinitializes cleanly
  let first = true
  const es = new EventSource(`${CONFIG_URL}/config/stream`)
  es.onmessage = () => {
    if (first) { first = false; return }
    window.location.reload()
  }
}

bootstrap().catch(console.error)
