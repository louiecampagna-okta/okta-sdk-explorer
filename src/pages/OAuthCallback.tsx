import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'

/**
 * This component is only rendered when the user lands on /login/callback
 * WITHOUT a "code" query param (e.g. a direct browser navigation).
 *
 * The real OAuth callback is handled in main.tsx before React renders,
 * so this component should almost never be reached in normal usage.
 */
export default function OAuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center gap-3 text-gray-500">
      <RefreshCw className="w-5 h-5 animate-spin text-okta-500" />
      <span className="text-sm">Redirecting…</span>
    </div>
  )
}
