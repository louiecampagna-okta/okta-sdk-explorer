import { useCallback } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { OktaConfig, SDKSettings } from '@/types'

const CONFIG_SERVER = 'http://localhost:3099'

interface Store {
  settings: Record<string, SDKSettings>
  save: (sdkId: string, config: Partial<OktaConfig>) => void
  clear: (sdkId: string) => void
  clearAll: () => void
}

const SERVER_SDKS = new Set(['nodejs-express', 'spring-boot', 'aspnet-core'])
const REQUIRED_SPA: (keyof OktaConfig)[]    = ['oktaDomain', 'clientId', 'redirectUri']
const REQUIRED_SERVER: (keyof OktaConfig)[] = ['oktaDomain', 'clientId', 'clientSecret', 'redirectUri']

function isConfigured(sdkId: string, config: Partial<OktaConfig>): boolean {
  const required = SERVER_SDKS.has(sdkId) ? REQUIRED_SERVER : REQUIRED_SPA
  return required.every((f) => !!config[f]?.toString().trim())
}

function withIssuer(config: Partial<OktaConfig>): Partial<OktaConfig> {
  if (config.oktaDomain && !config.issuer) {
    return { ...config, issuer: `https://${config.oktaDomain}/oauth2/default` }
  }
  return config
}

/** POST this SDK's config to its own namespace in the config server (best-effort) */
async function syncToConfigServer(sdkId: string, sdkConfig: Partial<OktaConfig>) {
  try {
    await fetch(`${CONFIG_SERVER}/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sdkId, ...sdkConfig }),
    })
  } catch {
    // Config server may not be running — silently ignore
  }
}

const useStore = create<Store>()(
  persist(
    (set, get) => ({
      settings: {},

      save: (sdkId, rawConfig) => {
        const config = withIssuer({
          scopes: ['openid', 'profile', 'email'],
          pkce: true,
          ...rawConfig,
        })

        set((state) => ({
          settings: {
            ...state.settings,
            [sdkId]: {
              sdkId,
              config,
              isConfigured: isConfigured(sdkId, config),
              updatedAt: Date.now(),
            },
          },
        }))

        // Store this SDK's config in its own namespace on the config server
        syncToConfigServer(sdkId, config)
      },

      clear: (sdkId) =>
        set((state) => {
          const next = { ...state.settings }
          delete next[sdkId]
          return { settings: next }
        }),

      clearAll: () => set({ settings: {} }),
    }),
    { name: 'okta-sdk-explorer-settings' }
  )
)

export function useSettings(sdkId: string) {
  const { settings, save, clear } = useStore()
  const entry = settings[sdkId] ?? null

  const saveConfig = useCallback(
    (config: Partial<OktaConfig>) => save(sdkId, config),
    [sdkId, save]
  )
  const clearConfig = useCallback(() => clear(sdkId), [sdkId, clear])

  return {
    config: entry?.config ?? {},
    isConfigured: entry?.isConfigured ?? false,
    updatedAt: entry?.updatedAt ?? null,
    saveConfig,
    clearConfig,
  }
}

export function useAllSettings() {
  return useStore((s) => s.settings)
}

export function useClearAll() {
  return useStore((s) => s.clearAll)
}
