export interface OktaConfig {
  oktaDomain: string
  issuer: string
  clientId: string
  clientSecret?: string
  redirectUri: string
  postLogoutRedirectUri?: string
  scopes: string[]
  pkce: boolean
}

export type SDKCategory = 'frontend' | 'backend'

export interface NPMPackage {
  name: string
  version: string
  manager: 'npm' | 'maven' | 'gradle' | 'nuget' | 'pip'
}

export interface SDKDefinition {
  id: string
  name: string
  fullName: string
  tagline: string
  description: string
  category: SDKCategory
  techStack: string[]
  brandColor: string
  textColor: string
  packages: NPMPackage[]
  docsUrl: string
  githubUrl: string
  features: string[]
  configFields: ConfigField[]
  hasLiveDemo: boolean
  /** If set, demo is an iframe pointing to this port. If unset, demo is embedded. */
  demoPort?: number
}

export interface ConfigField {
  id: keyof OktaConfig
  label: string
  type: 'text' | 'password' | 'url'
  placeholder: string
  required: boolean
  helpText: string
  validate?: (value: string) => string | null
}

export interface SDKSettings {
  sdkId: string
  config: Partial<OktaConfig>
  isConfigured: boolean
  updatedAt: number
}

export interface SettingsStore {
  settings: Record<string, SDKSettings>
  saveSettings: (sdkId: string, config: Partial<OktaConfig>) => void
  getSettings: (sdkId: string) => SDKSettings | null
  clearSettings: (sdkId: string) => void
  clearAll: () => void
}

export interface CodeTemplate {
  filename: string
  language: string
  description: string
  code: string
}

export interface SDKCodeExample {
  sdkId: string
  installCommand: string
  templates: CodeTemplate[]
  setupSteps: string[]
  runCommand?: string
  envVars?: { key: string; description: string; value: (cfg: Partial<OktaConfig>) => string }[]
}

export type WizardStep = 'domain' | 'app' | 'redirects' | 'review'

export interface WizardState {
  currentStep: WizardStep
  visitedSteps: WizardStep[]
  formData: Partial<OktaConfig>
}
