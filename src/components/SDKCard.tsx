import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Zap } from 'lucide-react'
import type { SDKDefinition } from '@/types'
import { useSettings } from '@/hooks/useSettings'

interface Props {
  sdk: SDKDefinition
}

const CATEGORY_LABELS: Record<string, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  fullstack: 'Full-Stack',
}

export default function SDKCard({ sdk }: Props) {
  const { isConfigured, config } = useSettings(sdk.id)

  return (
    <Link
      to={`/sdk/${sdk.id}`}
      className="card group flex flex-col hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
    >
      {/* Top accent bar */}
      <div className="h-1 w-full" style={{ backgroundColor: sdk.brandColor }} />

      <div className="p-5 flex flex-col flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-sm flex-shrink-0"
              style={{ backgroundColor: sdk.brandColor }}
            >
              <SDKIcon id={sdk.id} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-base leading-tight group-hover:text-okta-600 transition-colors">
                {sdk.name}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">{sdk.fullName}</p>
            </div>
          </div>

          <StatusBadge isConfigured={isConfigured} hasLiveDemo={sdk.hasLiveDemo} />
        </div>

        {/* Tagline */}
        <p className="text-xs font-medium text-gray-500 mb-2">{sdk.tagline}</p>

        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 flex-1 mb-4">
          {sdk.description}
        </p>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {sdk.techStack.slice(0, 3).map((tech) => (
            <span key={tech} className="badge badge-gray">
              {tech}
            </span>
          ))}
          {sdk.techStack.length > 3 && (
            <span className="badge badge-gray">+{sdk.techStack.length - 3}</span>
          )}
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">
            {CATEGORY_LABELS[sdk.category]}
          </span>
          {sdk.hasLiveDemo && (
            <span className="flex items-center gap-1 text-xs text-okta-500 font-medium">
              <Zap className="w-3 h-3" />
              Live demo
            </span>
          )}
          {isConfigured && (
            <span className="text-xs text-gray-400 font-mono truncate max-w-[120px]">
              {config.oktaDomain ?? ''}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}

function StatusBadge({ isConfigured, hasLiveDemo }: { isConfigured: boolean; hasLiveDemo: boolean }) {
  if (isConfigured) {
    return (
      <span className="badge badge-green flex-shrink-0">
        <CheckCircle2 className="w-3 h-3" />
        Configured
      </span>
    )
  }
  return (
    <span className="badge badge-gray flex-shrink-0">
      <Circle className="w-3 h-3" />
      Not configured
    </span>
  )
}

function SDKIcon({ id }: { id: string }) {
  const icons: Record<string, string> = {
    'okta-auth-js':      '⚡',
    'okta-react':        '⚛',
    'okta-angular':      'Ng',
    'okta-vue':          'V',
    'okta-signin-widget':'🔐',
    'nodejs-express':    'Ex',
    'spring-boot':       '🍃',
    'aspnet-core':       '.N',
  }
  return <span className="text-base">{icons[id] ?? '?'}</span>
}
