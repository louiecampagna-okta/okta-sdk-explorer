import { useState, useEffect } from 'react'
import { useParams, Navigate, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Settings2, Code2, Play, BookOpen, CheckCircle2, AlertCircle,
  Github, ExternalLink, ChevronDown, ChevronUp, Package,
} from 'lucide-react'
import ConfigWizard from '@/components/ConfigWizard'
import CodeBlock from '@/components/CodeBlock'
import DemoFrame from '@/components/DemoFrame'
import AuthJSDemo from '@/demos/AuthJSDemo'
import SignInWidgetDemo from '@/demos/SignInWidgetDemo'
import { SDK_MAP } from '@/data/sdks'
import { useSettings } from '@/hooks/useSettings'
import { getCodeExample, renderTemplate } from '@/utils/codeTemplates'
import type { CodeTemplate } from '@/types'

type Tab = 'overview' | 'configure' | 'demo' | 'code'

const VALID_TABS = new Set<Tab>(['overview', 'configure', 'demo', 'code'])

export default function SDKDetail() {
  const { sdkId }         = useParams<{ sdkId: string }>()
  const [searchParams]    = useSearchParams()
  const navigate          = useNavigate()

  const initialTab = (): Tab => {
    const t = searchParams.get('tab') as Tab | null
    return t && VALID_TABS.has(t) ? t : 'overview'
  }

  const [tab, setTab]           = useState<Tab>(initialTab)
  const [showWizard, setShowWizard] = useState(false)

  // Remove the ?tab= param from the URL once we've read it
  useEffect(() => {
    if (searchParams.get('tab')) {
      navigate({ search: '' }, { replace: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!sdkId || !SDK_MAP[sdkId]) return <Navigate to="/" replace />

  const sdk = SDK_MAP[sdkId]
  const { config, isConfigured, clearConfig } = useSettings(sdkId)

  let codeExample = null
  try { codeExample = getCodeExample(sdkId) } catch {}

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview',   label: 'Overview',   icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'configure',  label: 'Configure',  icon: <Settings2 className="w-3.5 h-3.5" /> },
    ...(sdk.hasLiveDemo ? [{ id: 'demo' as Tab, label: 'Live Demo', icon: <Play className="w-3.5 h-3.5" /> }] : []),
    ...(codeExample ? [{ id: 'code' as Tab, label: 'Code', icon: <Code2 className="w-3.5 h-3.5" /> }] : []),
  ]

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="card overflow-hidden">
        <div className="h-1.5 w-full" style={{ backgroundColor: sdk.brandColor }} />
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl shadow-md flex-shrink-0"
              style={{ backgroundColor: sdk.brandColor }}
            >
              <SDKBigIcon id={sdkId} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{sdk.fullName}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{sdk.tagline}</p>
              <div className="flex items-center gap-2 mt-2">
                <StatusChip isConfigured={isConfigured} />
                <span className="badge badge-gray capitalize">{sdk.category}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={sdk.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
            <a
              href={sdk.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Docs
            </a>
            <button
              onClick={() => setShowWizard(true)}
              className="btn-primary text-xs"
            >
              <Settings2 className="w-3.5 h-3.5" />
              {isConfigured ? 'Reconfigure' : 'Configure'}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px
              ${tab === t.id
                ? 'border-okta-500 text-okta-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="animate-fade-in">
        {tab === 'overview'  && <OverviewTab sdk={sdk} onConfigure={() => setShowWizard(true)} />}
        {tab === 'configure' && (
          <ConfigureTab
            sdk={sdk}
            isConfigured={isConfigured}
            config={config}
            onConfigure={() => setShowWizard(true)}
            onClear={clearConfig}
          />
        )}
        {tab === 'demo' && sdk.hasLiveDemo && (
          <DemoTab sdk={sdk} sdkId={sdkId} isConfigured={isConfigured} onConfigure={() => setShowWizard(true)} />
        )}
        {tab === 'code' && codeExample && (
          <CodeTab sdkId={sdkId} example={codeExample} config={config} isConfigured={isConfigured} onConfigure={() => setShowWizard(true)} />
        )}
      </div>

      {/* Wizard modal */}
      {showWizard && (
        <ConfigWizard sdk={sdk} onClose={() => setShowWizard(false)} />
      )}
    </div>
  )
}

/* ─── Tab: Overview ─── */
function OverviewTab({ sdk, onConfigure }: { sdk: typeof SDK_MAP[string]; onConfigure: () => void }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-2">About</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{sdk.description}</p>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Key features</h2>
          <ul className="space-y-2">
            {sdk.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Packages</h3>
          <div className="space-y-2">
            {sdk.packages.map((pkg) => (
              <div key={pkg.name} className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-gray-900 break-all">{pkg.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{pkg.version}</p>
                </div>
                <span className="badge badge-gray flex-shrink-0">{pkg.manager}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Tech stack</h3>
          <div className="flex flex-wrap gap-1.5">
            {sdk.techStack.map((t) => (
              <span key={t} className="badge badge-blue">{t}</span>
            ))}
          </div>
        </div>

        <button
          onClick={onConfigure}
          className="btn-primary w-full justify-center"
        >
          <Settings2 className="w-4 h-4" />
          Start Configuration
        </button>
      </div>
    </div>
  )
}

/* ─── Tab: Configure ─── */
function ConfigureTab({
  sdk, isConfigured, config, onConfigure, onClear,
}: {
  sdk: typeof SDK_MAP[string]
  isConfigured: boolean
  config: Partial<import('@/types').OktaConfig>
  onConfigure: () => void
  onClear: () => void
}) {
  const [showSecret, setShowSecret] = useState(false)

  if (!isConfigured) {
    return (
      <div className="card p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto">
          <Settings2 className="w-6 h-6 text-gray-400" />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Not yet configured</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Run the guided wizard to enter your Okta domain, client credentials, and redirect URIs.
          </p>
        </div>
        <button onClick={onConfigure} className="btn-primary">
          <Settings2 className="w-4 h-4" />
          Open Configuration Wizard
        </button>
      </div>
    )
  }

  const rows = [
    { label: 'Okta Domain',    value: config.oktaDomain ?? '—', mono: true },
    { label: 'Issuer',         value: config.issuer ?? '—', mono: true },
    { label: 'Client ID',      value: config.clientId ?? '—', mono: true },
    ...(config.clientSecret ? [{ label: 'Client Secret', value: showSecret ? config.clientSecret : '••••••••••••••••', mono: true, isSecret: true }] : []),
    { label: 'Redirect URI',   value: config.redirectUri ?? '—', mono: true },
    { label: 'Scopes',         value: (config.scopes ?? ['openid', 'profile', 'email']).join(' '), mono: true },
    { label: 'PKCE',           value: config.pkce !== false ? 'Enabled' : 'Disabled', mono: false },
  ]

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="px-5 py-3 bg-green-50 border-b border-green-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-800">Configuration saved</span>
        </div>
        <div>
          {rows.map((row, i) => (
            <div
              key={row.label}
              className={`flex items-center gap-4 px-5 py-3 ${i < rows.length - 1 ? 'border-b border-gray-100' : ''}`}
            >
              <span className="text-xs text-gray-500 w-28 flex-shrink-0">{row.label}</span>
              <span className={`text-xs flex-1 break-all ${row.mono ? 'font-mono' : ''} text-gray-900`}>
                {row.value}
              </span>
              {'isSecret' in row && row.isSecret && (
                <button
                  onClick={() => setShowSecret((v) => !v)}
                  className="text-xs text-okta-500 hover:text-okta-700 flex-shrink-0"
                >
                  {showSecret ? 'Hide' : 'Show'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={onConfigure} className="btn-primary">
          <Settings2 className="w-4 h-4" />
          Edit Configuration
        </button>
        <button
          onClick={() => { if (confirm('Clear configuration for this SDK?')) onClear() }}
          className="btn-secondary text-red-600 hover:text-red-700 hover:border-red-300"
        >
          Clear
        </button>
      </div>
    </div>
  )
}

/* ─── Tab: Demo ─── */
function DemoTab({
  sdk, sdkId, isConfigured, onConfigure,
}: {
  sdk: typeof SDK_MAP[string]
  sdkId: string
  isConfigured: boolean
  onConfigure: () => void
}) {
  // External live demos (React, Vue, Angular, Express) — opened in new tab
  if (sdk.demoPort) {
    const frontendPkg = sdk.packages.find(p => p.name.startsWith('@okta/') && !p.name.includes('okta-auth-js'))
      ?? sdk.packages[0]
    const sdkLabel = frontendPkg
      ? `${frontendPkg.name} ${frontendPkg.version.replace(/[\^~]/, '')}`
      : sdk.name
    return (
      <DemoFrame
        port={sdk.demoPort}
        title={sdk.name}
        sdkLabel={sdkLabel}
        brandColor={sdk.brandColor}
        isConfigured={isConfigured}
        onConfigure={onConfigure}
      />
    )
  }

  // Embedded live demos (Auth JS, Sign-In Widget)
  if (!isConfigured) {
    return (
      <div className="card p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-yellow-500 mx-auto" />
        <div>
          <h2 className="font-semibold text-gray-900">Configuration required</h2>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Configure your Okta credentials to run the live demo.
          </p>
        </div>
        <button onClick={onConfigure} className="btn-primary">Configure now</button>
      </div>
    )
  }

  if (sdkId === 'okta-auth-js') return <AuthJSDemo />
  if (sdkId === 'okta-signin-widget') return <SignInWidgetDemo />
  return null
}

/* ─── Tab: Code ─── */
function CodeTab({
  sdkId, example, config, isConfigured, onConfigure,
}: {
  sdkId: string
  example: ReturnType<typeof getCodeExample>
  config: Partial<import('@/types').OktaConfig>
  isConfigured: boolean
  onConfigure: () => void
}) {
  const [activeFile, setActiveFile] = useState(example.templates[0]?.filename ?? '')
  const [showEnv, setShowEnv] = useState(false)

  const template = example.templates.find((t) => t.filename === activeFile)
  const renderedCode = template ? renderTemplate(sdkId, activeFile, config) : ''

  const envVars = example.envVars ?? []
  const envContent = envVars.length
    ? envVars.map((e) => `${e.key}=${isConfigured ? e.value(config) : 'YOUR_VALUE'}`).join('\n')
    : ''

  return (
    <div className="space-y-5">
      {/* Config banner */}
      {!isConfigured && (
        <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
          <p className="text-sm text-yellow-800 flex-1">
            Code shown with placeholder values. <button onClick={onConfigure} className="font-medium underline">Configure your Okta org</button> to see real credentials.
          </p>
        </div>
      )}

      {/* Install command */}
      <div className="card p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-500 font-medium">Install</span>
        </div>
        <code className="text-xs font-mono text-gray-800 flex-1">{example.installCommand}</code>
      </div>

      {/* Setup steps */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Setup steps</h3>
        <ol className="space-y-2">
          {example.setupSteps.map((s, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-okta-500 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      {/* Env vars */}
      {envVars.length > 0 && (
        <div className="card overflow-hidden">
          <button
            onClick={() => setShowEnv((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <span>Environment variables (.env)</span>
            {showEnv ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showEnv && (
            <div className="border-t">
              <CodeBlock code={envContent} language="bash" filename=".env" />
            </div>
          )}
        </div>
      )}

      {/* File tabs + code */}
      <div className="space-y-2">
        <div className="flex gap-1 flex-wrap">
          {example.templates.map((t) => (
            <button
              key={t.filename}
              onClick={() => setActiveFile(t.filename)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors border
                ${activeFile === t.filename
                  ? 'bg-okta-500 text-white border-okta-500 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
            >
              {t.filename}
            </button>
          ))}
        </div>

        {template && (
          <div className="space-y-1">
            {template.description && (
              <p className="text-xs text-gray-500 px-1">{template.description}</p>
            )}
            <CodeBlock
              code={renderedCode}
              language={template.language}
              filename={template.filename}
            />
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Helpers ─── */
function StatusChip({ isConfigured }: { isConfigured: boolean }) {
  return isConfigured ? (
    <span className="badge badge-green">
      <CheckCircle2 className="w-3 h-3" />
      Configured
    </span>
  ) : (
    <span className="badge badge-yellow">
      <AlertCircle className="w-3 h-3" />
      Not configured
    </span>
  )
}

function SDKBigIcon({ id }: { id: string }) {
  const map: Record<string, string> = {
    'okta-auth-js': '⚡',
    'okta-react': '⚛',
    'okta-angular': 'Ng',
    'okta-vue': 'V',
    'okta-signin-widget': '🔐',
    'nodejs-express': 'Ex',
    'spring-boot': '🍃',
    'aspnet-core': '◆',
  }
  return <span className="text-xl">{map[id] ?? '?'}</span>
}
