import { useState, useEffect, useCallback, useRef } from 'react'
import { OktaAuth, type UserClaims, type AuthState } from '@okta/okta-auth-js'
import { LogIn, LogOut, User, RefreshCw, KeyRound, ShieldCheck, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import CodeBlock from '@/components/CodeBlock'
import { useSettings } from '@/hooks/useSettings'


type DemoState = 'idle' | 'loading' | 'authenticated' | 'error'

export default function AuthJSDemo() {
  const { config } = useSettings('okta-auth-js')
  const authRef = useRef<OktaAuth | null>(null)

  const [demoState, setDemoState] = useState<DemoState>('idle')
  const [authState, setAuthState] = useState<AuthState | null>(null)
  const [user, setUser] = useState<UserClaims | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showTokens, setShowTokens] = useState(false)
  const [tokenDetail, setTokenDetail] = useState<'access' | 'id' | null>(null)

  // (Re)build OktaAuth whenever config changes
  useEffect(() => {
    if (!config.oktaDomain || !config.clientId) return

    authRef.current?.stop()

    const redirectUri = config.redirectUri ?? `${window.location.origin}/login/callback`

    const auth = new OktaAuth({
      issuer: config.issuer ?? `https://${config.oktaDomain}/oauth2/default`,
      clientId: config.clientId,
      redirectUri,
      scopes: config.scopes ?? ['openid', 'profile', 'email'],
      pkce: true,
      tokenManager: { autoRenew: true, expireEarlySeconds: 120 },
    })

    auth.authStateManager.subscribe((s) => {
      setAuthState(s)
      if (s.isAuthenticated) {
        setDemoState('authenticated')
        auth.getUser().then(setUser).catch(() => {})
      } else {
        setDemoState('idle')
      }
    })

    auth.start()
    authRef.current = auth
    auth.authStateManager.updateAuthState()

    return () => { auth.stop() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.oktaDomain, config.clientId, config.issuer, config.redirectUri])

  const login = useCallback(async () => {
    if (!authRef.current) return
    setDemoState('loading')
    try {
      // Capture the current page URL at click time — not at module load time,
      // which would give the wrong URL since modules evaluate on initial page load.
      const returnUri = `${window.location.origin}${window.location.pathname}?tab=demo`
      sessionStorage.setItem('okta-explorer-return-uri', returnUri)
      await authRef.current.signInWithRedirect({ originalUri: returnUri })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed')
      setDemoState('error')
    }
  }, [])

  const logout = useCallback(async () => {
    if (!authRef.current) return
    try {
      await authRef.current.signOut({ postLogoutRedirectUri: window.location.origin })
      setUser(null); setAuthState(null); setDemoState('idle')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Logout failed')
    }
  }, [])

  const refreshUser = useCallback(async () => {
    if (!authRef.current) return
    setUser(await authRef.current.getUser())
  }, [])

  const accessToken = authState?.accessToken?.accessToken
  const idToken     = authState?.idToken?.idToken
  const expiresAt   = authState?.accessToken?.expiresAt

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Demo card */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-okta-500" />
            Auth JS Live Demo
          </h2>
          <span className={`badge ${
            demoState === 'authenticated' ? 'badge-green'
            : demoState === 'loading'    ? 'badge-yellow'
            : demoState === 'error'      ? 'badge-red'
            : 'badge-gray'
          }`}>
            {demoState === 'authenticated' ? 'Authenticated'
            : demoState === 'loading'      ? 'Redirecting to Okta…'
            : demoState === 'error'        ? 'Error'
            : 'Not signed in'}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Sign-in view */}
        {demoState !== 'authenticated' && (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 rounded-full bg-okta-50 border-2 border-okta-100 flex items-center justify-center mx-auto">
              <User className="w-7 h-7 text-okta-400" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Not signed in</p>
              <p className="text-sm text-gray-500 mt-1">
                Clicking below redirects to your Okta org at{' '}
                <code className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded">
                  {config.oktaDomain ?? '—'}
                </code>
                . After sign-in you're sent back here automatically.
              </p>
            </div>
            <button
              onClick={login}
              disabled={demoState === 'loading' || !authRef.current}
              className="btn-primary mx-auto"
            >
              {demoState === 'loading'
                ? <><RefreshCw className="w-4 h-4 animate-spin" />Redirecting…</>
                : <><LogIn className="w-4 h-4" />Sign in with Okta</>
              }
            </button>
          </div>
        )}

        {/* Authenticated view */}
        {demoState === 'authenticated' && user && (
          <div className="space-y-4">
            {/* User row */}
            <div className="flex items-center gap-4 bg-green-50 border border-green-100 rounded-xl p-4">
              <div className="w-10 h-10 rounded-full bg-okta-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {(user.name ?? user.email ?? '?').toString().charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate">{String(user.name ?? '—')}</p>
                <p className="text-sm text-gray-500 truncate">{String(user.email ?? '—')}</p>
                <p className="text-xs font-mono text-gray-400 truncate mt-0.5">{String(user.sub ?? '')}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={refreshUser} className="btn-ghost p-2" title="Refresh user info">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button onClick={logout} className="btn-secondary text-xs text-red-600 hover:border-red-300">
                  <LogOut className="w-3.5 h-3.5" />Sign out
                </button>
              </div>
            </div>

            {/* Claims */}
            <ClaimsGrid claims={user} />

            {/* Token inspector */}
            <div className="card overflow-hidden">
              <button
                onClick={() => setShowTokens(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-okta-400" />
                  Token inspector
                </span>
                {showTokens ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showTokens && (
                <div className="border-t p-4 space-y-3">
                  {expiresAt && (
                    <p className="text-xs text-gray-500">
                      Expires: <span className="font-mono">{new Date(expiresAt * 1000).toLocaleString()}</span>
                    </p>
                  )}
                  <div className="flex gap-2">
                    {['access', 'id'].map(type => (
                      <button
                        key={type}
                        onClick={() => setTokenDetail(tokenDetail === type as 'access'|'id' ? null : type as 'access'|'id')}
                        className={`badge cursor-pointer ${tokenDetail === type ? 'badge-blue' : 'badge-gray'}`}
                      >
                        {type === 'access' ? 'Access Token' : 'ID Token'}
                      </button>
                    ))}
                  </div>
                  {tokenDetail === 'access' && accessToken && (
                    <TokenDisplay token={accessToken} color="text-green-400" />
                  )}
                  {tokenDetail === 'id' && idToken && (
                    <TokenDisplay token={idToken} color="text-blue-400" />
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Code snippet */}
      <div>
        <p className="text-xs text-gray-500 mb-2 px-1">Code powering this demo</p>
        <CodeBlock
          language="typescript"
          filename="auth.ts"
          code={`import { OktaAuth } from '@okta/okta-auth-js'

const oktaAuth = new OktaAuth({
  issuer: '${config.issuer ?? `https://${config.oktaDomain ?? 'YOUR_OKTA_DOMAIN'}/oauth2/default`}',
  clientId: '${config.clientId ?? 'YOUR_CLIENT_ID'}',
  redirectUri: '${config.redirectUri ?? `${window.location.origin}/login/callback`}',
  scopes: ['openid', 'profile', 'email'],
  pkce: true,
  tokenManager: { autoRenew: true },
})

// Subscribe to auth state changes
oktaAuth.authStateManager.subscribe(state => {
  console.log('Authenticated:', state.isAuthenticated)
})

oktaAuth.start()

// Initiate login — browser redirects to Okta
await oktaAuth.signInWithRedirect({
  originalUri: window.location.href, // Return here after auth
})

// On /login/callback — exchange code for tokens
await oktaAuth.handleLoginRedirect()

// Get user claims from the ID token
const user = await oktaAuth.getUser()
console.log(user.name, user.email)

// Sign out (clears tokens and redirects to Okta logout)
await oktaAuth.signOut()`}
        />
      </div>
    </div>
  )
}

function ClaimsGrid({ claims }: { claims: UserClaims }) {
  const skip = new Set(['at_hash', 'nonce', 'ver', 'jti', 'rat'])
  const entries = Object.entries(claims).filter(([k]) => !skip.has(k))
  return (
    <div className="card p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">ID Token Claims</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {entries.map(([k, v]) => (
          <div key={k} className="text-xs">
            <span className="text-gray-400 font-mono">{k}: </span>
            <span className="text-gray-700 font-mono break-all">{String(v)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TokenDisplay({ token, color }: { token: string; color: string }) {
  return (
    <div className="bg-gray-900 rounded-lg p-3 overflow-auto max-h-32">
      <p className={`font-mono text-xs break-all ${color}`}>{token}</p>
    </div>
  )
}
