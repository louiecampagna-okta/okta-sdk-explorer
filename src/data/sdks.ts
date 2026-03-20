import { SDKDefinition } from '@/types'

const DOMAIN_FIELD = {
  id: 'oktaDomain' as const,
  label: 'Okta Domain',
  type: 'text' as const,
  placeholder: 'dev-1234567.okta.com',
  required: true,
  helpText: 'Your Okta organization domain — found in your Okta dashboard URL.',
  validate: (v: string) =>
    /^[a-zA-Z0-9-]+\.okta\.com$/.test(v.trim())
      ? null
      : 'Must be a valid Okta domain (e.g. dev-1234567.okta.com)',
}

const CLIENT_ID_FIELD = {
  id: 'clientId' as const,
  label: 'Client ID',
  type: 'text' as const,
  placeholder: '0oa1b2c3d4e5f6g7h8i9',
  required: true,
  helpText: 'Found in your Okta app integration under "Client Credentials".',
  validate: (v: string) =>
    v.trim().length >= 10 ? null : 'Client ID appears too short — check your Okta app.',
}

const CLIENT_SECRET_FIELD = {
  id: 'clientSecret' as const,
  label: 'Client Secret',
  type: 'password' as const,
  placeholder: '••••••••••••••••••••••••••••••••••••••••',
  required: true,
  helpText:
    'Found next to your Client ID. Required for server-side (confidential) apps.',
}

const REDIRECT_URI_FIELD = (placeholder: string, helpText?: string) => ({
  id: 'redirectUri' as const,
  label: 'Sign-in Redirect URI',
  type: 'url' as const,
  placeholder,
  required: true,
  helpText: helpText ?? 'Where Okta redirects after a successful login. Must be registered in your Okta app.',
  validate: (v: string) =>
    /^https?:\/\/.+/.test(v.trim()) ? null : 'Must be a valid URL starting with http:// or https://',
})

export const SDKS: SDKDefinition[] = [
  {
    id: 'okta-auth-js',
    name: 'Auth JS',
    fullName: 'Okta Auth JavaScript SDK',
    tagline: 'Core JS authentication engine',
    description:
      'The foundation of all Okta browser SDKs. A full-featured, framework-agnostic library implementing OAuth 2.0 and OIDC. Use it directly when you need complete control, or as the engine powering the React/Angular/Vue SDKs.',
    category: 'frontend',
    techStack: ['JavaScript', 'TypeScript', 'Browser / Node.js'],
    brandColor: '#007dc1',
    textColor: '#ffffff',
    packages: [{ name: '@okta/okta-auth-js', version: '^7.9.1', manager: 'npm' }],
    docsUrl: 'https://github.com/okta/okta-auth-js#readme',
    githubUrl: 'https://github.com/okta/okta-auth-js',
    features: [
      'OAuth 2.0 & OIDC flows',
      'PKCE by default',
      'Automatic token refresh',
      'Cross-tab token sync',
      'MFA & passwordless support',
      'Session management',
    ],
    configFields: [DOMAIN_FIELD, CLIENT_ID_FIELD, REDIRECT_URI_FIELD(
      'http://localhost:5173/login/callback',
      'The portal runs on port 5173 and its /login/callback route handles this redirect directly.',
    )],
    hasLiveDemo: true,
  },
  {
    id: 'okta-react',
    name: 'React',
    fullName: 'Okta React SDK',
    tagline: 'Hooks & components for React apps',
    description:
      'Official React SDK built on okta-auth-js. Ships with a <Security> provider, useOktaAuth hook, protected route utilities, and a built-in LoginCallback component — everything you need to add enterprise auth to a React application.',
    category: 'frontend',
    techStack: ['React 18+', 'TypeScript', 'React Router 6'],
    brandColor: '#149eca',
    textColor: '#ffffff',
    packages: [
      { name: '@okta/okta-auth-js', version: '^7.9.1', manager: 'npm' },
      { name: '@okta/okta-react', version: '^6.9.0', manager: 'npm' },
    ],
    docsUrl: 'https://github.com/okta/okta-react#readme',
    githubUrl: 'https://github.com/okta/okta-react',
    features: [
      '<Security> context provider',
      'useOktaAuth() hook',
      '<LoginCallback> component',
      'Protected route helpers',
      'Token renewal lifecycle',
    ],
    configFields: [DOMAIN_FIELD, CLIENT_ID_FIELD, REDIRECT_URI_FIELD(
      'http://localhost:5174/login/callback',
      'The React demo runs on port 5174 and handles its own callback — not the portal.',
    )],
    hasLiveDemo: true,
    demoPort: 5174,
  },
  {
    id: 'okta-angular',
    name: 'Angular',
    fullName: 'Okta Angular SDK',
    tagline: 'Services, guards & decorators for Angular',
    description:
      'Official Angular SDK providing an OktaAuthModule, OktaAuthStateService, injectable OktaAuth, route guards (OktaAuthGuard), and an HTTP interceptor for attaching bearer tokens — all integrated with Angular\'s DI and RxJS ecosystem.',
    category: 'frontend',
    techStack: ['Angular 17+', 'TypeScript', 'RxJS', 'Angular Router'],
    brandColor: '#dd0031',
    textColor: '#ffffff',
    packages: [
      { name: '@okta/okta-auth-js', version: '^7.9.1', manager: 'npm' },
      { name: '@okta/okta-angular', version: '^7.1.0', manager: 'npm' },
    ],
    docsUrl: 'https://github.com/okta/okta-angular#readme',
    githubUrl: 'https://github.com/okta/okta-angular',
    features: [
      'OktaAuthModule',
      'OktaAuthStateService with RxJS',
      'OktaAuthGuard for route protection',
      'HTTP bearer-token interceptor',
      'Standalone component support',
    ],
    configFields: [DOMAIN_FIELD, CLIENT_ID_FIELD, REDIRECT_URI_FIELD(
      'http://localhost:4200/login/callback',
      'The Angular demo runs on port 4200 and handles its own callback — not the portal.',
    )],
    hasLiveDemo: true,
    demoPort: 4200,
  },
  {
    id: 'okta-vue',
    name: 'Vue',
    fullName: 'Okta Vue SDK',
    tagline: 'Composables & plugin for Vue 3',
    description:
      'Official Vue 3 SDK. Install as a Vue plugin and get access to useAuth() composable, navigation guards, and reactive auth state — all built on the Composition API and compatible with Pinia or Vuex.',
    category: 'frontend',
    techStack: ['Vue 3', 'TypeScript', 'Composition API', 'Vue Router 4'],
    brandColor: '#42b983',
    textColor: '#ffffff',
    packages: [
      { name: '@okta/okta-auth-js', version: '^7.9.1', manager: 'npm' },
      { name: '@okta/okta-vue', version: '^5.9.0', manager: 'npm' },
    ],
    docsUrl: 'https://github.com/okta/okta-vue#readme',
    githubUrl: 'https://github.com/okta/okta-vue',
    features: [
      'OktaVue plugin',
      'useAuth() Composition API hook',
      'Vue Router navigation guards',
      'Reactive isAuthenticated / user',
      'Token storage & refresh',
    ],
    configFields: [DOMAIN_FIELD, CLIENT_ID_FIELD, REDIRECT_URI_FIELD(
      'http://localhost:5175/login/callback',
      'The Vue demo runs on port 5175 and handles its own callback — not the portal.',
    )],
    hasLiveDemo: true,
    demoPort: 5175,
  },
  {
    id: 'okta-signin-widget',
    name: 'Sign-In Widget',
    fullName: 'Okta Sign-In Widget',
    tagline: 'Drop-in branded auth UI',
    description:
      'A pre-built, fully customizable sign-in UI that handles the complete authentication journey: passwords, MFA, social login, self-service registration, and password recovery — with zero UI code required from you.',
    category: 'frontend',
    techStack: ['Vanilla JS', 'HTML/CSS', 'Any framework'],
    brandColor: '#007dc1',
    textColor: '#ffffff',
    packages: [{ name: '@okta/okta-signin-widget', version: '^7.25.0', manager: 'npm' }],
    docsUrl: 'https://github.com/okta/okta-signin-widget#readme',
    githubUrl: 'https://github.com/okta/okta-signin-widget',
    features: [
      'Password & passwordless login',
      'Multi-factor authentication',
      'Social / enterprise IdP login',
      'Self-service registration',
      'Customizable themes & i18n',
    ],
    configFields: [DOMAIN_FIELD, CLIENT_ID_FIELD, REDIRECT_URI_FIELD(
      'http://localhost:5173/login/callback',
      'The portal runs on port 5173 and its /login/callback route handles this redirect directly.',
    )],
    hasLiveDemo: true,
  },
  {
    id: 'nodejs-express',
    name: 'Node / Express',
    fullName: 'Okta OIDC Middleware for Express',
    tagline: 'OIDC middleware for Express.js servers',
    description:
      'Add OIDC-based authentication to any Express.js application with the official @okta/oidc-middleware package. Handles the authorization code flow, session management, and provides ensureAuthenticated middleware for protecting routes.',
    category: 'backend',
    techStack: ['Node.js 20+', 'Express 4', 'TypeScript', 'express-session'],
    brandColor: '#339933',
    textColor: '#ffffff',
    packages: [
      { name: '@okta/oidc-middleware', version: '^4.4.0', manager: 'npm' },
      { name: 'express-session', version: '^1.18.0', manager: 'npm' },
    ],
    docsUrl: 'https://github.com/okta/okta-oidc-js/tree/master/packages/oidc-middleware',
    githubUrl: 'https://github.com/okta/okta-oidc-js',
    features: [
      'Authorization code flow',
      'Session-based authentication',
      'ensureAuthenticated() middleware',
      'userContext on req object',
      'Logout & token revocation',
    ],
    configFields: [
      DOMAIN_FIELD,
      CLIENT_ID_FIELD,
      CLIENT_SECRET_FIELD,
      REDIRECT_URI_FIELD(
        'http://localhost:3001/authorization-code/callback',
        'The Express server runs on port 3001 and @okta/oidc-middleware registers this callback route automatically.',
      ),
    ],
    hasLiveDemo: true,
    demoPort: 3001,
  },
  {
    id: 'spring-boot',
    name: 'Spring Boot',
    fullName: 'Okta Spring Boot Starter',
    tagline: 'Zero-config Spring Security OAuth',
    description:
      'The official Okta Spring Boot starter auto-configures Spring Security with Okta. Drop in the dependency, add three properties, and you get OAuth 2.0 login, OIDC logout, JWT resource server validation, and Group-based authority mapping.',
    category: 'backend',
    techStack: ['Java 21', 'Spring Boot 3.x', 'Spring Security', 'Maven / Gradle'],
    brandColor: '#6db33f',
    textColor: '#ffffff',
    packages: [
      { name: 'com.okta.spring:okta-spring-boot-starter', version: '3.0.7', manager: 'maven' },
    ],
    docsUrl: 'https://github.com/okta/okta-spring-boot#readme',
    githubUrl: 'https://github.com/okta/okta-spring-boot',
    features: [
      'Auto-configured Spring Security',
      'OAuth 2.0 login flow',
      'JWT resource server',
      'Okta groups → Spring authorities',
      'OIDC logout endpoint',
    ],
    configFields: [
      DOMAIN_FIELD,
      CLIENT_ID_FIELD,
      CLIENT_SECRET_FIELD,
      REDIRECT_URI_FIELD(
        'http://localhost:8080/login/oauth2/code/okta',
        'Spring Security auto-registers this callback route when okta-spring-boot-starter is on the classpath.',
      ),
    ],
    hasLiveDemo: false,
  },
  {
    id: 'aspnet-core',
    name: '.NET',
    fullName: 'Okta ASP.NET Core SDK',
    tagline: 'OIDC middleware for ASP.NET Core',
    description:
      'The official Okta SDK for ASP.NET Core applications. Provides OIDC authentication middleware, policy-based authorization, claims transformation, and a clean API for accessing user identity — compatible with .NET 6, 7, and 8.',
    category: 'backend',
    techStack: ['.NET 8', 'C#', 'ASP.NET Core', 'NuGet'],
    brandColor: '#512bd4',
    textColor: '#ffffff',
    packages: [
      { name: 'Okta.AspNetCore', version: '4.4.0', manager: 'nuget' },
    ],
    docsUrl: 'https://github.com/okta/okta-aspnetcore#readme',
    githubUrl: 'https://github.com/okta/okta-aspnetcore',
    features: [
      'OIDC authentication middleware',
      'Cookie + token auth support',
      'Claims-based identity',
      'Policy-based authorization',
      '[Authorize] attribute support',
    ],
    configFields: [
      DOMAIN_FIELD,
      CLIENT_ID_FIELD,
      CLIENT_SECRET_FIELD,
      REDIRECT_URI_FIELD(
        'https://localhost:5001/authorization-code/callback',
        'Okta.AspNetCore middleware registers this callback path automatically in the OIDC pipeline.',
      ),
    ],
    hasLiveDemo: false,
  },
]

export const SDK_MAP = Object.fromEntries(SDKS.map((s) => [s.id, s]))

export const CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'All SDKs' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
]
