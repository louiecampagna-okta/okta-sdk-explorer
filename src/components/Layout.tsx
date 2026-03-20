import { Link, useLocation } from 'react-router-dom'
import { ChevronLeft, Github, Settings2 } from 'lucide-react'
import { useClearAll } from '@/hooks/useSettings'

interface Props {
  children: React.ReactNode
}

export default function Layout({ children }: Props) {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const clearAll = useClearAll()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!isHome && (
              <Link to="/" className="btn-ghost -ml-1 text-gray-500 hover:text-gray-900">
                <ChevronLeft className="w-4 h-4" />
                All SDKs
              </Link>
            )}
            {isHome && (
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-7 h-7 rounded-lg bg-okta-500 flex items-center justify-center shadow-sm group-hover:bg-okta-600 transition-colors">
                  <OktaLogo />
                </div>
                <span className="font-semibold text-gray-900 text-sm">Okta SDK Explorer</span>
              </Link>
            )}
            {!isHome && (
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-okta-500 flex items-center justify-center shadow-sm">
                  <OktaLogo />
                </div>
                <span className="font-semibold text-gray-900 text-sm">Okta SDK Explorer</span>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                if (confirm('Clear all saved SDK configurations?')) clearAll()
              }}
              className="btn-ghost text-gray-500 hover:text-gray-700"
              title="Clear all saved configurations"
            >
              <Settings2 className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Reset all</span>
            </button>
            <a
              href="https://github.com/okta"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-gray-500 hover:text-gray-700"
              title="Okta on GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-gray-400">
          <span>Okta SDK Explorer — community reference app</span>
          <a
            href="https://developer.okta.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-okta-500 transition-colors"
          >
            developer.okta.com →
          </a>
        </div>
      </footer>
    </div>
  )
}

function OktaLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
      <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2" fill="none" />
      <circle cx="12" cy="12" r="3.5" fill="white" />
    </svg>
  )
}
