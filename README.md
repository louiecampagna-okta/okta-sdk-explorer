# Okta SDK Explorer

An interactive monorepo that runs **8 Okta SDK demos simultaneously**. Configure your Okta org once in the portal and every running app updates instantly via a shared config server — no restarts required.

## Quick start

```bash
# 1. Install everything
npm run install:all

# 2. Start all services
npm run dev
```

That's it. All 6 services start and the portal opens at **http://localhost:5173**.

## Services

| Port | Service | SDK |
|------|---------|-----|
| **5173** | Portal (this app) | `@okta/okta-auth-js` · `@okta/okta-signin-widget` (embedded live demos) |
| **3099** | Config server | Shared config store + SSE push |
| **5174** | React demo | `@okta/okta-react` v6 |
| **5175** | Vue demo | `@okta/okta-vue` v5 |
| **4200** | Angular demo | `@okta/okta-angular` v7 |
| **3001** | Express demo | `@okta/oidc-middleware` v4 |

Spring Boot and .NET are **code-only** (require external runtimes) — their `Code` tabs generate fully configured, copy-paste-ready code.

## How config sync works

```
Portal  ──POST /config──▶  Config Server (3099)
                                │
                     SSE broadcast to all subscribers
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
         React demo        Vue demo         Angular demo
         (hot-reinit)      (page reload)    (page reload)
```

1. You enter your Okta credentials in the portal wizard
2. On save, the portal POSTs to the config server **and** saves to `localStorage`
3. The config server writes `okta-config.json` at the repo root
4. All connected demo apps receive the update via SSE and reinitialize OktaAuth
5. The portal's embedded Auth JS and Sign-In Widget demos reinitialize in-place

## Okta app setup — register all redirect URIs

When creating your OIDC app in the Okta Admin Console, add **all** of these as sign-in redirect URIs so every demo works without extra setup:

```
http://localhost:5173/login/callback                  # Portal (Auth JS, Sign-In Widget)
http://localhost:5174/login/callback                  # React demo
http://localhost:5175/login/callback                  # Vue demo
http://localhost:4200/login/callback                  # Angular demo
http://localhost:3001/authorization-code/callback     # Express demo
```

Sign-out redirect URI: `http://localhost:5173`

## Project structure

```
/                        Root = portal (React + Vite)
├── src/                 Portal source
│   ├── data/sdks.ts     All 8 SDK definitions
│   ├── hooks/useSettings.ts  Config store (localStorage + config server)
│   ├── components/
│   │   ├── ConfigWizard.tsx  Guided setup wizard
│   │   ├── DemoFrame.tsx     Launch panel for external demo apps
│   │   └── CodeBlock.tsx     Syntax-highlighted code viewer
│   ├── pages/
│   │   ├── Home.tsx          SDK card grid
│   │   └── SDKDetail.tsx     Overview / Configure / Demo / Code tabs
│   ├── demos/
│   │   ├── AuthJSDemo.tsx        Embedded Auth JS demo
│   │   └── SignInWidgetDemo.tsx  Embedded Sign-In Widget demo
│   └── utils/codeTemplates.ts  Code generation for all 8 SDKs
├── sdk-apps/
│   ├── config-server/   Shared config API (Node, no deps, port 3099)
│   ├── react-demo/      @okta/okta-react live app (port 5174)
│   ├── vue-demo/        @okta/okta-vue live app (port 5175)
│   ├── angular-demo/    @okta/okta-angular live app (port 4200)
│   └── express-demo/    @okta/oidc-middleware server (port 3001)
├── okta-config.json     Saved config (gitignored — written at runtime)
└── package.json         Orchestrates everything with concurrently
```

## npm scripts

```bash
npm run dev              # Start ALL services
npm run dev:portal       # Portal only (port 5173)
npm run dev:config       # Config server only (port 3099)
npm run dev:react        # React demo (port 5174)
npm run dev:vue          # Vue demo (port 5175)
npm run dev:angular      # Angular demo (port 4200)
npm run dev:express      # Express demo (port 3001)
npm run install:all      # Install deps for all apps
```
