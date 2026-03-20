import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Zap, AlertCircle, X } from 'lucide-react'
import SDKCard from '@/components/SDKCard'
import { SDKS, CATEGORIES } from '@/data/sdks'
import { useAllSettings } from '@/hooks/useSettings'

export default function Home() {
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const allSettings = useAllSettings()
  const navigate = useNavigate()

  // Pick up any auth_error dropped by the pre-render callback handler
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const err = params.get('auth_error')
    if (err) {
      setAuthError(decodeURIComponent(err))
      // Clean the param from the URL without a page reload
      navigate('/', { replace: true })
    }
  }, [navigate])

  const configuredCount = Object.values(allSettings).filter((s) => s.isConfigured).length

  const filtered = SDKS.filter((sdk) => {
    const matchCat = category === 'all' || sdk.category === category
    const matchQuery =
      !query ||
      sdk.name.toLowerCase().includes(query.toLowerCase()) ||
      sdk.fullName.toLowerCase().includes(query.toLowerCase()) ||
      sdk.techStack.some((t) => t.toLowerCase().includes(query.toLowerCase()))
    return matchCat && matchQuery
  })

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Auth error banner */}
      {authError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-800">Sign-in failed</p>
            <p className="text-xs text-red-600 font-mono break-all mt-0.5">{authError}</p>
          </div>
          <button onClick={() => setAuthError(null)} className="text-red-400 hover:text-red-600 flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero */}
      <div className="text-center space-y-3 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-okta-50 border border-okta-100 text-xs text-okta-700 font-medium mb-2">
          <Zap className="w-3.5 h-3.5" />
          {SDKS.length} Okta SDKs — all in one place
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 text-balance">
          Okta SDK Explorer
        </h1>
        <p className="text-base text-gray-500 max-w-xl mx-auto text-balance">
          Configure your Okta organization once per SDK, then get live demos and
          copy-paste ready code samples with your real credentials pre-filled.
        </p>
        {configuredCount > 0 && (
          <p className="text-sm text-okta-600 font-medium">
            {configuredCount} of {SDKS.length} SDKs configured
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SDKs…"
            className="input pl-9"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                category === cat.id
                  ? 'bg-okta-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* SDK Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((sdk) => (
            <SDKCard key={sdk.id} sdk={sdk} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium">No SDKs match "{query}"</p>
          <button
            onClick={() => { setQuery(''); setCategory('all') }}
            className="mt-3 text-sm text-okta-500 hover:text-okta-700"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* How it works */}
      <div className="border-t border-gray-200 pt-8">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">
          How it works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((step) => (
            <div key={step.step} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-okta-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {step.step}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{step.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const HOW_IT_WORKS = [
  {
    step: 1,
    title: 'Pick an SDK',
    desc: 'Choose from Auth JS, React, Angular, Vue, Sign-In Widget, Node/Express, Spring Boot, or .NET.',
  },
  {
    step: 2,
    title: 'Configure your Okta org',
    desc: 'Follow the guided wizard to enter your domain, client ID, and redirect URIs — saved locally in your browser.',
  },
  {
    step: 3,
    title: 'Run the demo or copy the code',
    desc: 'Launch a live interactive demo (Auth JS, Widget) or get copy-paste code samples pre-filled with your config.',
  },
]
