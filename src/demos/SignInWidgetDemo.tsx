import { useEffect, useRef, useState } from 'react'
import OktaSignIn from '@okta/okta-signin-widget'
import { OktaAuth, type UserClaims } from '@okta/okta-auth-js'
import '@okta/okta-signin-widget/css/okta-sign-in.min.css'
import { LogOut, ChevronDown, ChevronUp, RefreshCw, AlertCircle } from 'lucide-react'
import CodeBlock from '@/components/CodeBlock'
import { useSettings } from '@/hooks/useSettings'

type DemoState = 'loading' | 'widget' | 'authenticated' | 'error'

export default function SignInWidgetDemo() {
  const { config } = useSettings('okta-signin-widget')

  const [demoState, setDemoState] = useState<DemoState>('loading')
  const [user,      setUser]      = useState<UserClaims | null>(null)
  const [error,     setError]     = useState<string | null>(null)
  const [showCode,  setShowCode]  = useState(false)

  const authRef    = useRef<OktaAuth | null>(null)
  const widgetRef  = useRef<OktaSignIn | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // ── Step 1: check auth state on every mount ──────────────────────────────
  // After the OAuth redirect returns to this page, tokens are already stored
  // in the browser's sessionStorage/localStorage. We build an OktaAuth instance,
  // subscribe to its state, and let it tell us whether the user is logged in.
  // Only if they're NOT logged in do we proceed to render the widget.
  useEffect(() => {
    if (!config.oktaDomain || !config.clientId) return

    const auth = new OktaAuth({
      issuer:      config.issuer      ?? `https://${config.oktaDomain}/oauth2/default`,
      clientId:    config.clientId,
      redirectUri: config.redirectUri ?? `${window.location.origin}/login/callback`,
      scopes:      config.scopes      ?? ['openid', 'profile', 'email'],
      pkce:        true,
    })

    authRef.current = auth

    auth.authStateManager.subscribe((state) => {
      if (state.isAuthenticated) {
        auth.getUser()
          .then((u) => { setUser(u); setDemoState('authenticated') })
          .catch(() => setDemoState('authenticated'))
      } else {
        setDemoState('widget')
      }
    })

    auth.start()
    auth.authStateManager.updateAuthState()

    return () => { auth.stop(); authRef.current = null }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.oktaDomain, config.clientId, config.issuer, config.redirectUri])

  // ── Step 2: mount the widget only when NOT authenticated ─────────────────
  useEffect(() => {
    if (demoState !== 'widget') return
    if (!config.oktaDomain || !config.clientId) return
    if (!containerRef.current) return

    widgetRef.current?.remove()
    widgetRef.current = null
    setError(null)

    const widget = new OktaSignIn({
      baseUrl:     `https://${config.oktaDomain}`,
      clientId:    config.clientId,
      redirectUri: config.redirectUri ?? `${window.location.origin}/login/callback`,
      authParams: {
        issuer:  config.issuer ?? `https://${config.oktaDomain}/oauth2/default`,
        scopes:  config.scopes ?? ['openid', 'profile', 'email'],
        pkce:    true,
      },
    })

    widgetRef.current = widget

    // Record where to return after the OAuth redirect
    sessionStorage.setItem(
      'okta-explorer-return-uri',
      `${window.location.origin}${window.location.pathname}?tab=demo`,
    )

    widget
      .showSignInAndRedirect({ el: '#okta-widget-host' })
      .catch((err: Error) => {
        if (err.message?.includes('WIDGET_REMOVED') || err.name === 'AuthApiError') return
        setError(err.message)
      })

    return () => { widget.remove(); widgetRef.current = null }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoState, config.oktaDomain, config.clientId])

  const logout = async () => {
    try {
      await authRef.current?.signOut({ postLogoutRedirectUri: window.location.origin })
      setUser(null)
      setDemoState('widget')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Logout failed')
    }
  }

  const redirectUri = config.redirectUri ?? `${window.location.origin}/login/callback`

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Demo card */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
            <span>🔐</span>Sign-In Widget — Live Demo
          </h2>
          <span className={`badge ${
            demoState === 'authenticated' ? 'badge-green'
            : demoState === 'widget'      ? 'badge-gray'
            : demoState === 'error'       ? 'badge-red'
            : 'badge-yellow'
          }`}>
            {demoState === 'authenticated' ? 'Authenticated'
            : demoState === 'widget'       ? 'Sign in'
            : demoState === 'error'        ? 'Error'
            : 'Loading…'}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="px-5 py-3 bg-red-50 border-b border-red-100 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Loading */}
        {demoState === 'loading' && (
          <div className="p-8 text-center">
            <RefreshCw className="w-6 h-6 text-okta-400 animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Checking auth state…</p>
          </div>
        )}

        {/* Widget */}
        {(demoState === 'widget' || demoState === 'loading') && (
          <div className="p-4">
            {demoState === 'widget' && (
              <div className="px-0 pb-2 text-xs text-okta-800 bg-okta-50 border border-okta-100 rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
                <span className="text-okta-500">ℹ</span>
                After signing in, Okta redirects back here automatically.
              </div>
            )}
            <div id="okta-widget-host" ref={containerRef} />
          </div>
        )}

        {/* Authenticated */}
        {demoState === 'authenticated' && user && (
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
              <div className="w-10 h-10 rounded-full bg-okta-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {String(user.name ?? user.email ?? '?').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{String(user.name ?? '—')}</p>
                <p className="text-sm text-gray-500 truncate">{String(user.email ?? '—')}</p>
              </div>
              <button onClick={logout} className="btn-secondary text-xs text-red-600 hover:border-red-300 flex-shrink-0">
                <LogOut className="w-3.5 h-3.5" />Sign out
              </button>
            </div>

            {/* Claims */}
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-2 bg-gray-50 border-b">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">ID Token Claims</span>
              </div>
              <div className="divide-y divide-gray-100 max-h-56 overflow-y-auto">
                {Object.entries(user)
                  .filter(([k]) => !['at_hash', 'nonce', 'ver', 'jti', 'idp', 'rat'].includes(k))
                  .map(([k, v]) => (
                    <div key={k} className="flex gap-3 px-4 py-2 text-xs">
                      <span className="text-gray-400 font-mono w-24 flex-shrink-0">{k}</span>
                      <span className="text-gray-700 font-mono break-all">{String(v)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Code */}
      <div className="card overflow-hidden">
        <button
          onClick={() => setShowCode(v => !v)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <span>Widget initialization code</span>
          {showCode ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showCode && (
          <div className="border-t">
            <CodeBlock
              language="typescript"
              filename="sign-in-widget.ts"
              code={`import OktaSignIn from '@okta/okta-signin-widget'
import '@okta/okta-signin-widget/css/okta-sign-in.min.css'

const widget = new OktaSignIn({
  baseUrl: 'https://${config.oktaDomain ?? 'YOUR_OKTA_DOMAIN'}',
  clientId: '${config.clientId ?? 'YOUR_CLIENT_ID'}',
  redirectUri: '${redirectUri}',
  authParams: {
    issuer: '${config.issuer ?? `https://${config.oktaDomain ?? 'YOUR_OKTA_DOMAIN'}/oauth2/default`}',
    scopes: ['openid', 'profile', 'email'],
    pkce: true,
  },
})

// Renders the widget and performs a full OAuth redirect on submit.
// Works on Classic Engine and Identity Engine orgs.
widget.showSignInAndRedirect({
  el: '#widget-container',
})`}
            />
          </div>
        )}
      </div>
    </div>
  )
}
