import { useEffect, useState, useCallback } from 'react'
import { Route, Routes, useNavigate, Navigate } from 'react-router-dom'
import { OktaAuth, toRelativeUrl } from '@okta/okta-auth-js'
import { Security, LoginCallback, useOktaAuth } from '@okta/okta-react'

const CONFIG_URL = 'http://localhost:3099'

interface OktaConfig {
  oktaDomain?: string
  issuer?: string
  clientId?: string
  redirectUri?: string
  scopes?: string[]
}

const SDK_ID = 'okta-react'

/* ── Config via SDK-specific endpoint + SSE ─────────────────────────────── */
function useRemoteConfig() {
  const [cfg, setCfg] = useState<OktaConfig | null>(null)

  useEffect(() => {
    fetch(`${CONFIG_URL}/config/${SDK_ID}`)
      .then(r => r.json())
      .then(setCfg)
      .catch(() => setCfg({}))

    const es = new EventSource(`${CONFIG_URL}/config/stream`)
    // SSE broadcasts the full namespaced config — read only this SDK's slice
    es.onmessage = e => setCfg((JSON.parse(e.data) as Record<string, OktaConfig>)[SDK_ID] ?? {})
    es.onerror = () => {}
    return () => es.close()
  }, [])

  return cfg
}

/* ── Build OktaAuth from config ─────────────────────────────────────────── */
function buildAuth(cfg: OktaConfig): OktaAuth | null {
  if (!cfg.oktaDomain || !cfg.clientId) return null
  return new OktaAuth({
    issuer: cfg.issuer ?? `https://${cfg.oktaDomain}/oauth2/default`,
    clientId: cfg.clientId,
    // Always use this app's own origin — the shared config's redirectUri
    // belongs to the portal (port 5173) and must not be used here.
    redirectUri: window.location.origin + '/login/callback',
    scopes: cfg.scopes ?? ['openid', 'profile', 'email'],
    pkce: true,
    tokenManager: { autoRenew: true },
  })
}

/* ── Root ────────────────────────────────────────────────────────────────── */
export default function App() {
  const cfg = useRemoteConfig()
  const [oktaAuth, setOktaAuth] = useState<OktaAuth | null>(null)

  useEffect(() => {
    if (!cfg) return
    const prev = oktaAuth
    const next = buildAuth(cfg)
    if (next) { next.start(); setOktaAuth(next) }
    return () => { prev?.stop() }
  }, [cfg?.oktaDomain, cfg?.clientId, cfg?.issuer])

  if (cfg === null) return <Shell><StatusBox status="loading" msg="Connecting to config server…" /></Shell>
  if (!oktaAuth)    return <Shell><StatusBox status="unconfigured" msg="Not configured yet" sub="Enter your Okta credentials in the portal to activate this demo." /></Shell>

  return <SecuredApp oktaAuth={oktaAuth} />
}

function SecuredApp({ oktaAuth }: { oktaAuth: OktaAuth }) {
  const navigate = useNavigate()
  const restore  = useCallback((_: OktaAuth, uri: string) =>
    navigate(toRelativeUrl(uri || '/', window.location.origin), { replace: true }), [navigate])

  return (
    <Security oktaAuth={oktaAuth} restoreOriginalUri={restore}>
      <Routes>
        <Route path="/"                element={<Home oktaAuth={oktaAuth} />} />
        <Route path="/login/callback"  element={<LoginCallback />} />
        <Route path="/profile"         element={<Profile />} />
        <Route path="*"                element={<Navigate to="/" replace />} />
      </Routes>
    </Security>
  )
}

/* ── Home ────────────────────────────────────────────────────────────────── */
function Home({ oktaAuth }: { oktaAuth: OktaAuth }) {
  const { authState } = useOktaAuth()

  if (!authState) return <Shell><StatusBox status="loading" msg="Checking auth state…" /></Shell>

  if (authState.isAuthenticated) return <Navigate to="/profile" replace />

  return (
    <Shell>
      <Card>
        <SDKBadge label="@okta/okta-react" version="v6" color="#149eca" />
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', margin: '16px 0 8px' }}>
          React SDK Demo
        </h1>
        <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
          Uses the <code>&lt;Security&gt;</code> provider, <code>useOktaAuth()</code> hook,
          and <code>&lt;LoginCallback&gt;</code> to handle the full auth flow.
        </p>
        <button onClick={() => oktaAuth.signInWithRedirect()} style={btnStyle('#149eca')}>
          Sign in with Okta
        </button>
      </Card>
    </Shell>
  )
}

/* ── Profile ─────────────────────────────────────────────────────────────── */
function Profile() {
  const { authState, oktaAuth } = useOktaAuth()

  if (!authState?.isAuthenticated) return <Navigate to="/" replace />

  const claims = authState.idToken?.claims ?? {}
  return (
    <Shell>
      <Card>
        <SDKBadge label="@okta/okta-react" version="v6" color="#149eca" />
        <Avatar name={String(claims.name ?? claims.email ?? '?')} />
        <h2 style={{ fontSize: 18, fontWeight: 700, margin: '12px 0 4px' }}>{String(claims.name ?? '—')}</h2>
        <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>{String(claims.email ?? '—')}</p>
        <ClaimsTable claims={claims} />
        <button onClick={() => oktaAuth.signOut()} style={{ ...btnStyle('#ef4444'), marginTop: 20 }}>
          Sign out
        </button>
      </Card>
    </Shell>
  )
}

/* ── Shared UI ───────────────────────────────────────────────────────────── */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f8fafc' }}>
      {children}
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '28px 32px', maxWidth: 420, width: '100%', boxShadow: '0 1px 3px rgba(0,0,0,.08)' }}>
      {children}
    </div>
  )
}

function SDKBadge({ label, version, color }: { label: string; version: string; color: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, background: color + '18', border: `1px solid ${color}44`, fontSize: 11, fontWeight: 600, color, fontFamily: 'monospace' }}>
      {label} <span style={{ opacity: 0.7 }}>{version}</span>
    </span>
  )
}

function Avatar({ name }: { name: string }) {
  return (
    <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#149eca', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 22, fontWeight: 700, margin: '16px auto 0' }}>
      {name.charAt(0).toUpperCase()}
    </div>
  )
}

function ClaimsTable({ claims }: { claims: Record<string, unknown> }) {
  const skip = new Set(['at_hash', 'nonce', 'ver', 'jti', 'idp'])
  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', fontSize: 12 }}>
      {Object.entries(claims).filter(([k]) => !skip.has(k)).map(([k, v], i) => (
        <div key={k} style={{ display: 'flex', gap: 12, padding: '8px 12px', background: i % 2 ? '#f8fafc' : '#fff', borderTop: i > 0 ? '1px solid #e2e8f0' : 'none' }}>
          <span style={{ color: '#94a3b8', fontFamily: 'monospace', minWidth: 80, flexShrink: 0 }}>{k}</span>
          <span style={{ color: '#334155', fontFamily: 'monospace', wordBreak: 'break-all' }}>{String(v)}</span>
        </div>
      ))}
    </div>
  )
}

function StatusBox({ status, msg, sub }: { status: string; msg: string; sub?: string }) {
  const colors: Record<string, string> = { loading: '#007dc1', unconfigured: '#f59e0b', error: '#ef4444' }
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: colors[status] ?? '#94a3b8', margin: '0 auto 16px', boxShadow: `0 0 0 4px ${(colors[status] ?? '#94a3b8')}33` }} />
        <p style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>{msg}</p>
        {sub && <p style={{ color: '#64748b', fontSize: 13, lineHeight: 1.5 }}>{sub}</p>}
      </div>
    </Card>
  )
}

const btnStyle = (bg: string): React.CSSProperties => ({
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  width: '100%', padding: '10px 20px', borderRadius: 8, border: 'none',
  background: bg, color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer',
})
