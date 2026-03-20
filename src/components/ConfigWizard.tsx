import { useState } from 'react'
import {
  X, ChevronRight, ChevronLeft, Check, AlertCircle,
  Globe, Key, Link2, ClipboardCheck, ExternalLink,
} from 'lucide-react'
import type { SDKDefinition, OktaConfig, ConfigField, WizardStep } from '@/types'
import { useSettings } from '@/hooks/useSettings'

interface Props {
  sdk: SDKDefinition
  onClose: () => void
}

const STEPS: { id: WizardStep; label: string; icon: React.ReactNode }[] = [
  { id: 'domain',    label: 'Okta Domain',  icon: <Globe className="w-4 h-4" /> },
  { id: 'app',       label: 'App Setup',    icon: <Key className="w-4 h-4" /> },
  { id: 'redirects', label: 'Redirect URIs', icon: <Link2 className="w-4 h-4" /> },
  { id: 'review',    label: 'Review',       icon: <ClipboardCheck className="w-4 h-4" /> },
]

export default function ConfigWizard({ sdk, onClose }: Props) {
  const { config: savedConfig, saveConfig } = useSettings(sdk.id)
  const [step, setStep] = useState<WizardStep>('domain')
  const [formData, setFormData] = useState<Partial<OktaConfig>>({ ...savedConfig })
  const [errors, setErrors] = useState<Partial<Record<keyof OktaConfig, string>>>({})
  const [saved, setSaved] = useState(false)

  const currentStepIdx = STEPS.findIndex((s) => s.id === step)

  const fieldsForStep = (s: WizardStep): ConfigField[] => {
    switch (s) {
      case 'domain':
        return sdk.configFields.filter((f) => f.id === 'oktaDomain')
      case 'app':
        return sdk.configFields.filter((f) => ['clientId', 'clientSecret'].includes(f.id))
      case 'redirects':
        return sdk.configFields.filter((f) => ['redirectUri', 'postLogoutRedirectUri'].includes(f.id))
      default:
        return []
    }
  }

  const validate = (fields: ConfigField[]): boolean => {
    const newErrors: Partial<Record<keyof OktaConfig, string>> = {}
    let valid = true
    fields.forEach((field) => {
      const value = (formData[field.id] as string | undefined) ?? ''
      if (field.required && !value.trim()) {
        newErrors[field.id] = `${field.label} is required`
        valid = false
      } else if (value.trim() && field.validate) {
        const err = field.validate(value.trim())
        if (err) { newErrors[field.id] = err; valid = false }
      }
    })
    setErrors(newErrors)
    return valid
  }

  const next = () => {
    const fields = fieldsForStep(step)
    if (!validate(fields)) return
    const idx = currentStepIdx
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1].id)
  }

  const back = () => {
    const idx = currentStepIdx
    if (idx > 0) setStep(STEPS[idx - 1].id)
  }

  const save = () => {
    saveConfig(formData)
    setSaved(true)
    setTimeout(() => { onClose() }, 1200)
  }

  const handleChange = (id: keyof OktaConfig, value: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }))
    if (errors[id]) setErrors((e) => { const n = { ...e }; delete n[id]; return n })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl flex flex-col max-h-[90vh] animate-slide-up">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: sdk.brandColor }}
            >
              <SDKMiniIcon id={sdk.id} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">{sdk.name} Configuration</h2>
              <p className="text-xs text-gray-400">{sdk.fullName}</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost text-gray-400 hover:text-gray-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step progress */}
        <div className="px-6 py-3 bg-gray-50 border-b">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const done = i < currentStepIdx
              const active = s.id === step
              return (
                <div key={s.id} className="flex items-center">
                  <button
                    onClick={() => i <= currentStepIdx && setStep(s.id)}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-lg transition-colors text-xs
                      ${active ? 'bg-okta-500 text-white font-medium shadow-sm' : ''}
                      ${done ? 'text-okta-500 cursor-pointer hover:bg-okta-50' : ''}
                      ${!active && !done ? 'text-gray-400 cursor-not-allowed' : ''}
                    `}
                    disabled={i > currentStepIdx}
                  >
                    {done ? <Check className="w-3 h-3" /> : s.icon}
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <ChevronRight className={`w-3.5 h-3.5 mx-0.5 ${i < currentStepIdx ? 'text-okta-400' : 'text-gray-300'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step !== 'review' ? (
            <StepForm
              step={step}
              sdk={sdk}
              fields={fieldsForStep(step)}
              formData={formData}
              errors={errors}
              onChange={handleChange}
            />
          ) : (
            <ReviewStep sdk={sdk} formData={formData} saved={saved} />
          )}
        </div>

        {/* Footer nav */}
        <div className="px-6 py-4 border-t bg-gray-50 rounded-b-2xl flex items-center justify-between">
          <button
            onClick={back}
            disabled={currentStepIdx === 0}
            className="btn-secondary disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step !== 'review' ? (
            <button onClick={next} className="btn-primary">
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={save} className="btn-primary" disabled={saved}>
              {saved ? (
                <><Check className="w-4 h-4" />Saved!</>
              ) : (
                'Save Configuration'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function StepForm({
  step, sdk, fields, formData, errors, onChange,
}: {
  step: WizardStep
  sdk: SDKDefinition
  fields: ConfigField[]
  formData: Partial<OktaConfig>
  errors: Partial<Record<keyof OktaConfig, string>>
  onChange: (id: keyof OktaConfig, value: string) => void
}) {
  const instructions = STEP_INSTRUCTIONS[step]?.(sdk)

  return (
    <div className="space-y-5">
      {/* Instructions panel */}
      {instructions && (
        <div className="rounded-xl bg-okta-50 border border-okta-100 p-4">
          <h3 className="text-xs font-semibold text-okta-700 uppercase tracking-wide mb-2">
            {instructions.title}
          </h3>
          <ol className="space-y-1.5">
            {instructions.steps.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-okta-900">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-okta-500 text-white text-[10px] flex items-center justify-center font-bold mt-0.5">
                  {i + 1}
                </span>
                <span dangerouslySetInnerHTML={{ __html: s }} />
              </li>
            ))}
          </ol>
          {instructions.link && (
            <a
              href={instructions.link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs text-okta-600 hover:text-okta-800 font-medium"
            >
              {instructions.link.label}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Form fields */}
      {fields.map((field) => (
        <FormField
          key={field.id}
          field={field}
          value={(formData[field.id] as string | undefined) ?? ''}
          error={errors[field.id]}
          onChange={(v) => onChange(field.id, v)}
        />
      ))}
    </div>
  )
}

function FormField({
  field, value, error, onChange,
}: {
  field: ConfigField
  value: string
  error?: string
  onChange: (v: string) => void
}) {
  return (
    <div>
      <label className="label">
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type={field.type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className={`input ${error ? 'input-error' : ''}`}
      />
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          {error}
        </p>
      )}
      {!error && field.helpText && (
        <p className="mt-1 text-xs text-gray-400">{field.helpText}</p>
      )}
    </div>
  )
}

function ReviewStep({
  sdk, formData, saved,
}: {
  sdk: SDKDefinition
  formData: Partial<OktaConfig>
  saved: boolean
}) {
  const rows: { label: string; value: string; secret?: boolean }[] = [
    { label: 'Okta Domain',    value: formData.oktaDomain ?? '—' },
    { label: 'Issuer',         value: formData.oktaDomain ? `https://${formData.oktaDomain}/oauth2/default` : '—' },
    { label: 'Client ID',      value: formData.clientId ?? '—' },
    ...(formData.clientSecret
      ? [{ label: 'Client Secret', value: formData.clientSecret, secret: true }]
      : []),
    { label: 'Redirect URI',   value: formData.redirectUri ?? '—' },
  ]

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Review your configuration before saving. These values will be stored in your browser
        and pre-filled into code samples.
      </p>

      <div className="rounded-xl border border-gray-200 overflow-hidden">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={`flex items-start gap-3 px-4 py-3 ${i < rows.length - 1 ? 'border-b border-gray-100' : ''}`}
          >
            <span className="text-xs text-gray-500 w-28 flex-shrink-0 pt-0.5">{row.label}</span>
            <span className={`text-xs font-mono break-all ${row.value === '—' ? 'text-gray-300' : 'text-gray-900'}`}>
              {row.secret ? '••••••••••••••••' : row.value}
            </span>
          </div>
        ))}
      </div>

      {saved && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
          <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
          Configuration saved! Code samples are now pre-filled with your values.
        </div>
      )}
    </div>
  )
}

const STEP_INSTRUCTIONS: Record<
  string,
  (sdk: SDKDefinition) => { title: string; steps: string[]; link?: { label: string; url: string } } | null
> = {
  domain: () => ({
    title: 'Finding your Okta Domain',
    steps: [
      'Log in to your <strong>Okta Admin Console</strong>',
      'Your domain is in the browser URL bar — e.g. <code class="bg-okta-100 px-1 rounded text-[11px]">dev-1234567.okta.com</code>',
      'It also appears in the top-right corner under your account name',
      'Copy <strong>only</strong> the domain part — no <code class="bg-okta-100 px-1 rounded text-[11px]">https://</code> prefix',
    ],
    link: {
      label: 'Open Okta Admin Console',
      url: 'https://developer.okta.com/login',
    },
  }),
  app: (sdk) => ({
    title: `Creating an Okta App for ${sdk.name}`,
    steps: [
      'In the Admin Console go to <strong>Applications → Applications</strong>',
      'Click <strong>Create App Integration</strong>',
      sdk.category === 'backend'
        ? 'Choose <strong>OIDC — OpenID Connect</strong> and <strong>Web Application</strong>'
        : 'Choose <strong>OIDC — OpenID Connect</strong> and <strong>Single-Page Application</strong>',
      'Give it a name, accept defaults, then click <strong>Save</strong>',
      'Copy the <strong>Client ID</strong> from the General tab',
      sdk.category !== 'frontend'
        ? 'Copy the <strong>Client Secret</strong> too (click "Show" next to it)'
        : 'No Client Secret needed for SPAs (PKCE is used instead)',
    ],
    link: {
      label: 'Okta App Integration docs',
      url: 'https://developer.okta.com/docs/guides/implement-grant-type/authcodepkce/main/',
    },
  }),
  redirects: (sdk) => {
    const redirectField = sdk.configFields.find((f) => f.id === 'redirectUri')
    const uri = redirectField?.placeholder ?? 'http://localhost:PORT/callback'

    // Sign-out redirect — show for all frontend SDKs and for backend SDKs that
    // have a live demo (Express), since those actually do an Okta-side logout.
    const origin = uri.replace(/\/(login\/callback|callback|authorization-code\/callback)$/, '')
    const showSignOut = sdk.category !== 'backend' || !!sdk.demoPort

    return {
      title: 'Configure redirect URIs',
      steps: [
        'In your Okta app open the <strong>General</strong> tab and click <strong>Edit</strong>',
        `Under <strong>Sign-in redirect URIs</strong> add: <code class="bg-okta-100 px-1 rounded text-[11px]">${uri}</code>`,
        ...(showSignOut
          ? [`Under <strong>Sign-out redirect URIs</strong> add: <code class="bg-okta-100 px-1 rounded text-[11px]">${origin}</code>`]
          : []),
        'Click <strong>Save</strong>',
        sdk.hasLiveDemo && sdk.demoPort
          ? `The demo runs at <code class="bg-okta-100 px-1 rounded text-[11px]">http://localhost:${sdk.demoPort}</code> and handles its own callback — the portal does <strong>not</strong> intercept it`
          : !sdk.demoPort
          ? 'The portal\'s <code class="bg-okta-100 px-1 rounded text-[11px]">/login/callback</code> route handles this redirect'
          : '',
      ].filter(Boolean),
    }
  },
  review: () => null,
}

function SDKMiniIcon({ id }: { id: string }) {
  const map: Record<string, string> = {
    'okta-auth-js': '⚡',
    'okta-react': '⚛',
    'okta-angular': 'A',
    'okta-vue': 'V',
    'okta-signin-widget': '🔐',
    'nodejs-express': 'Ex',
    'spring-boot': '🍃',
    'aspnet-core': '◆',
  }
  return <span>{map[id] ?? '?'}</span>
}
