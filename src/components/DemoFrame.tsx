import { useState, useEffect, useCallback } from 'react'
import {
  ExternalLink, RefreshCw, AlertCircle, Wifi, WifiOff,
  Info, CheckCircle2,
} from 'lucide-react'

interface Props {
  port: number
  title: string
  sdkLabel: string   // e.g. "@okta/okta-react v6"
  brandColor: string
  isConfigured: boolean
  onConfigure: () => void
}

const CONFIG_SERVER = 'http://localhost:3099'

export default function DemoFrame({
  port, title, sdkLabel, brandColor, isConfigured, onConfigure,
}: Props) {
  const url = `http://localhost:${port}`
  const [appUp, setAppUp] = useState<boolean | null>(null)
  const [cfgUp, setCfgUp] = useState<boolean | null>(null)
  const [previewKey, setPreviewKey] = useState(0)

  const check = useCallback(async () => {
    try {
      await fetch(`${CONFIG_SERVER}/health`, { signal: AbortSignal.timeout(1500) })
      setCfgUp(true)
    } catch { setCfgUp(false) }

    try {
      await fetch(url, { mode: 'no-cors', signal: AbortSignal.timeout(2500) })
      setAppUp(true)
    } catch { setAppUp(false) }
  }, [url])

  useEffect(() => {
    check()
    const t = setInterval(check, 5000)
    return () => clearInterval(t)
  }, [check])

  // Not configured yet
  if (!isConfigured) {
    return (
      <div className="card p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-yellow-500 mx-auto" />
        <div>
          <h2 className="font-semibold text-gray-900">Configuration required</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Enter your Okta credentials first. The demo app will read them
            automatically from the config server.
          </p>
        </div>
        <button onClick={onConfigure} className="btn-primary">Configure now</button>
      </div>
    )
  }

  // Config server down
  if (cfgUp === false) {
    return <ServiceDown message="Config server (port 3099) is not running." command="npm run dev" />
  }

  // App server down
  if (appUp === false) {
    return (
      <ServiceDown
        message={`${title} demo server (port ${port}) is not running.`}
        command="npm run dev"
      />
    )
  }

  // Connecting
  if (appUp === null) {
    return (
      <div className="card p-8 text-center space-y-3">
        <RefreshCw className="w-7 h-7 text-okta-400 mx-auto animate-spin" />
        <p className="text-sm text-gray-500">Connecting to {title} demo on port {port}…</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Launch card */}
      <div className="card overflow-hidden">
        <div className="h-1 w-full" style={{ backgroundColor: brandColor }} />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold font-mono"
                  style={{ background: brandColor + '18', color: brandColor, border: `1px solid ${brandColor}44` }}
                >
                  {sdkLabel}
                </span>
                <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                  <Wifi className="w-3 h-3" />
                  Running on :{port}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900 mt-2">{title} Demo</h2>
              <p className="text-sm text-gray-500 max-w-md">
                The demo app is running and has received your Okta configuration from the config
                server. Open it in a new tab to run the full sign-in flow.
              </p>
            </div>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex-shrink-0 text-sm"
              style={{ backgroundColor: brandColor, borderColor: brandColor }}
            >
              <ExternalLink className="w-4 h-4" />
              Open {title} demo
            </a>
          </div>

          {/* Why new tab explainer */}
          <div className="mt-5 flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-800 space-y-0.5">
              <p className="font-medium">OAuth redirects can't run inside an iframe</p>
              <p>
                Okta's sign-in page sets <code className="bg-amber-100 px-1 rounded font-mono">X-Frame-Options: DENY</code>,
                which blocks it from loading inside any iframe — this is a browser security policy,
                not something we can override. The demo works correctly when opened in its own tab.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What to expect */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">What you'll see</h3>
        <ol className="space-y-2">
          {STEPS[title] ? STEPS[title].map((s, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-okta-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {s}
            </li>
          )) : DEFAULT_STEPS.map((s, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-okta-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      {/* Live preview (read-only, pointer-events disabled) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">App preview (read-only — interact in new tab)</p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPreviewKey(k => k + 1)}
              className="btn-ghost p-1.5 text-gray-400"
              title="Reload preview"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost p-1.5 text-gray-400"
              title="Open in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-gray-200">
          {/* Transparent overlay blocks all interaction */}
          <div
            className="absolute inset-0 z-10 cursor-not-allowed"
            title="Open in new tab to interact"
            onClick={() => window.open(url, '_blank')}
            style={{ cursor: 'pointer' }}
          />
          <div className="absolute top-2 right-2 z-20">
            <span className="badge badge-gray text-[10px]">preview only — click to open</span>
          </div>
          <iframe
            key={previewKey}
            src={url}
            title={`${title} preview`}
            className="w-full bg-white"
            style={{ height: 420, pointerEvents: 'none' }}
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      </div>
    </div>
  )
}

function ServiceDown({ message, command }: { message: string; command: string }) {
  return (
    <div className="card p-8 text-center space-y-4">
      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mx-auto">
        <WifiOff className="w-5 h-5 text-red-500" />
      </div>
      <div>
        <h2 className="font-semibold text-gray-900">Server not running</h2>
        <p className="text-sm text-red-600 mt-1">{message}</p>
        <div className="mt-3 bg-gray-900 rounded-lg px-4 py-3 inline-block">
          <code className="text-xs text-green-400 font-mono">{command}</code>
        </div>
        <p className="text-xs text-gray-400 mt-2">Run from the project root to start all services.</p>
      </div>
    </div>
  )
}

const DEFAULT_STEPS = [
  'The demo app loads with a "Sign in with Okta" button',
  'Clicking it redirects you to your Okta login page',
  'After signing in, Okta redirects back to the demo app',
  'You see your profile info and ID token claims',
]

const STEPS: Record<string, string[]> = {
  React: [
    'The <Security> provider initialises with your Okta config (read from the config server)',
    'Click "Sign in with Okta" → full OAuth redirect to your Okta org',
    'After login, LoginCallback exchanges the code for tokens and calls restoreOriginalUri',
    'useOktaAuth() hook exposes isAuthenticated, idToken claims, and the logout function',
  ],
  Vue: [
    'OktaVue plugin initialises with config from the config server',
    'Click "Sign in with Okta" → signInWithRedirect() navigates to Okta',
    'navigationGuard protects the /profile route until authenticated',
    'useAuth() composable provides reactive auth state and the OktaAuth instance',
  ],
  Angular: [
    'OktaAuthModule bootstraps with config fetched via APP_INITIALIZER',
    'Click "Sign in with Okta" → OktaAuth.signInWithRedirect()',
    'OktaCallbackComponent handles the redirect and updates auth state',
    'OktaAuthStateService provides a reactive RxJS observable of the auth state',
  ],
  Express: [
    'Server starts and reads your Okta config from the config server',
    'Click "Sign in with Okta" → ExpressOIDC middleware starts the auth code flow',
    'Okta redirects to /authorization-code/callback; middleware exchanges the code for tokens',
    'req.userContext.userinfo is populated with your profile; session is established',
  ],
}
