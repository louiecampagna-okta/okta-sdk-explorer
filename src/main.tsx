import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

const CALLBACK_PATH   = '/login/callback'
const STORAGE_KEY     = 'okta-sdk-explorer-settings'
const RETURN_URI_KEY  = 'okta-explorer-return-uri'

/** Read Okta config directly from localStorage — no Zustand needed pre-render */
function readConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const { state } = JSON.parse(raw) as { state?: { settings?: Record<string, { config?: Record<string, unknown> }> } }
    const s = state?.settings
    return (
      s?.['okta-auth-js']?.config ??
      s?.['okta-signin-widget']?.config ??
      null
    ) as { oktaDomain?: string; issuer?: string; clientId?: string; redirectUri?: string; scopes?: string[] } | null
  } catch {
    return null
  }
}

/**
 * If this page load is an OAuth callback, exchange the code for tokens here —
 * before React ever renders — then hard-redirect to the original demo page.
 *
 * Doing this outside React eliminates every StrictMode double-invoke issue:
 * there is no component lifecycle, no useEffect, no second run.
 *
 * Returns true if we handled the callback (caller should not mount React).
 */
async function handleCallbackIfNeeded(): Promise<boolean> {
  const isCallback =
    window.location.pathname === CALLBACK_PATH &&
    (window.location.search.includes('code=') || window.location.hash.includes('code='))

  if (!isCallback) return false

  const cfg = readConfig()
  if (!cfg?.oktaDomain || !cfg?.clientId) return false

  // Dynamic import — only load okta-auth-js for callback pages
  const { OktaAuth } = await import('@okta/okta-auth-js')

  const auth = new OktaAuth({
    issuer:      cfg.issuer      ?? `https://${cfg.oktaDomain}/oauth2/default`,
    clientId:    cfg.clientId,
    redirectUri: cfg.redirectUri ?? `${window.location.origin}${CALLBACK_PATH}`,
    scopes:      cfg.scopes      ?? ['openid', 'profile', 'email'],
    pkce:        true,
  })

  // Read the return URI before any async ops that might clear sessionStorage
  const explorerUri = sessionStorage.getItem(RETURN_URI_KEY)

  try {
    await auth.handleLoginRedirect()

    sessionStorage.removeItem(RETURN_URI_KEY)
    const returnUri = explorerUri ?? auth.getOriginalUri() ?? '/'
    auth.removeOriginalUri()

    // Hard-redirect: clears the callback URL and starts fresh on the demo page
    window.location.replace(returnUri)
  } catch (err) {
    sessionStorage.removeItem(RETURN_URI_KEY)
    console.error('[okta-callback]', err)
    const msg = err instanceof Error ? err.message : String(err)
    window.location.replace(`/?auth_error=${encodeURIComponent(msg)}`)
  }

  return true  // Whether success or error, we're navigating — don't render React
}

handleCallbackIfNeeded().then(handled => {
  if (handled) return  // navigating away — nothing to render

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
})
