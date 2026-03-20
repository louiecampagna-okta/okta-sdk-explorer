#!/usr/bin/env node
/**
 * Okta Express Demo — uses @okta/oidc-middleware
 * Reads config from the shared config server on startup.
 * Subscribes to the config server's SSE stream and auto-restarts when config changes.
 */

const express    = require('express')
const session    = require('express-session')
const fs         = require('fs')
const path       = require('path')
const http       = require('http')

const PORT       = 3001
const CONFIG_URL = 'http://localhost:3099'
const CONFIG_FILE = path.join(__dirname, '../../okta-config.json')

// ── HTML templates ──────────────────────────────────────────────────────────
const PAGE = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; background: #f8fafc; color: #1e293b; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px 32px; max-width: 440px; width: 100%; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .badge { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 999px; background: #33993318; border: 1px solid #33993344; font-size: 11px; font-weight: 600; font-family: monospace; color: #339933; }
    h1 { font-size: 22px; font-weight: 700; margin: 16px 0 8px; }
    h2 { font-size: 18px; font-weight: 700; text-align: center; margin: 12px 0 4px; }
    p  { color: #64748b; font-size: 14px; line-height: 1.6; margin-bottom: 24px; }
    .email { text-align: center; margin-bottom: 20px; }
    .avatar { width: 56px; height: 56px; border-radius: 50%; background: #339933; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 22px; font-weight: 700; margin: 16px auto 0; }
    button, .btn { display: block; width: 100%; padding: 10px 20px; border-radius: 8px; border: none; font-weight: 600; font-size: 14px; cursor: pointer; text-align: center; text-decoration: none; }
    .btn-primary { background: #339933; color: #fff; }
    .btn-primary:hover { background: #2d7a2d; }
    .btn-danger  { background: #ef4444; color: #fff; margin-top: 20px; }
    .btn-danger:hover  { background: #dc2626; }
    .claims { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; font-size: 12px; margin-bottom: 8px; }
    .claim-row { display: flex; gap: 12px; padding: 8px 12px; border-top: 1px solid #e2e8f0; }
    .claim-row:first-child { border-top: none; }
    .claim-row:nth-child(even) { background: #f8fafc; }
    .key { color: #94a3b8; font-family: monospace; min-width: 80px; flex-shrink: 0; }
    .val { color: #334155; font-family: monospace; word-break: break-all; }
    .dot { width: 12px; height: 12px; border-radius: 50%; background: #f59e0b; box-shadow: 0 0 0 4px #f59e0b33; margin: 0 auto 16px; }
  </style>
</head>
<body><div class="card">${body}</div></body>
</html>`

const HOME_PAGE = PAGE('Okta Express Demo', `
  <span class="badge">@okta/oidc-middleware v4</span>
  <h1>Express Demo</h1>
  <p>Server-side OAuth 2.0 Authorization Code flow using <code>@okta/oidc-middleware</code> with Express sessions.</p>
  <a href="/login" class="btn btn-primary">Sign in with Okta</a>
`)

const UNCONFIGURED = PAGE('Not Configured', `
  <span class="badge">@okta/oidc-middleware v4</span>
  <div style="text-align:center;padding:20px 0 8px">
    <div class="dot"></div>
    <p style="font-weight:600;color:#1e293b;margin-bottom:8px">Not configured yet</p>
    <p style="margin-bottom:0">Enter your Okta credentials in the portal to activate this demo.</p>
  </div>
`)

function profilePage(userinfo) {
  const skip = new Set(['iss', 'aud', 'iat', 'exp', 'at_hash', 'nonce', 'ver', 'jti', 'idp'])
  const rows = Object.entries(userinfo)
    .filter(([k]) => !skip.has(k))
    .map(([k, v], i) => `<div class="claim-row"><span class="key">${k}</span><span class="val">${String(v)}</span></div>`)
    .join('')
  const initial = String(userinfo.name ?? userinfo.email ?? '?').charAt(0).toUpperCase()
  return PAGE('Profile', `
    <span class="badge">@okta/oidc-middleware v4</span>
    <div class="avatar">${initial}</div>
    <h2>${userinfo.name ?? '—'}</h2>
    <p class="email">${userinfo.email ?? '—'}</p>
    <div class="claims">${rows}</div>
    <a href="/logout" class="btn btn-danger">Sign out</a>
  `)
}

// ── Server setup ─────────────────────────────────────────────────────────────
const appInstance = express()
let server = null

const SDK_ID = 'nodejs-express'

async function fetchConfig() {
  try {
    // Fetch only this SDK's config from the namespaced endpoint
    return await fetch(`${CONFIG_URL}/config/${SDK_ID}`).then(r => r.json())
  } catch {
    // Fall back to the config file and read this SDK's slice
    if (fs.existsSync(CONFIG_FILE)) {
      try {
        const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
        return saved[SDK_ID] ?? {}
      } catch {}
    }
    return {}
  }
}

async function start() {
  const config = await fetchConfig()
  const app = express()

  app.use(session({ secret: 'okta-demo-secret-change-in-prod', resave: true, saveUninitialized: false }))

  if (!config.oktaDomain || !config.clientId || !config.clientSecret) {
    app.get('*', (req, res) => res.send(UNCONFIGURED))
    server = app.listen(PORT, () => console.log(`\n🟩 Express Demo  →  http://localhost:${PORT}  (not configured)\n`))
    startPolling(config)   // restart the moment credentials appear (or change)
    return
  }

  let oidc
  try {
    const { ExpressOIDC } = require('@okta/oidc-middleware')
    oidc = new ExpressOIDC({
      issuer:       `https://${config.oktaDomain}/oauth2/default`,
      client_id:    config.clientId,
      client_secret: config.clientSecret,
      appBaseUrl:   `http://localhost:${PORT}`,
      redirect_uri: `http://localhost:${PORT}/authorization-code/callback`,
      scope:        'openid profile email',
      response_type: 'code',
    })
    app.use(oidc.router)
  } catch (e) {
    console.error('Failed to init OIDC:', e.message)
    app.get('*', (req, res) => res.send(PAGE('Error', `<p>OIDC init failed: ${e.message}</p>`)))
    server = app.listen(PORT, () => {})
    startPolling(config)   // restart when credentials are corrected
    return
  }

  app.get('/', (req, res) => {
    if (req.userContext?.userinfo) {
      return res.send(profilePage(req.userContext.userinfo))
    }
    res.send(HOME_PAGE)
  })

  app.get('/profile', oidc.ensureAuthenticated(), (req, res) => {
    res.send(profilePage(req.userContext.userinfo))
  })

  // Explicit logout — oidc.router provides this too, but only after 'ready' fires.
  // Having it here ensures it works even when OIDC is still initialising.
  app.get('/logout', (req, res) => {
    // Grab the ID token before destroying the session — Okta needs it as
    // id_token_hint to identify which session to end.
    const idToken = req.userContext?.tokens?.id_token

    req.session.destroy(() => {
      if (!idToken) {
        // Not authenticated or token unavailable — just go home
        return res.redirect('/')
      }

      // Redirect to Okta's logout endpoint.
      // post_logout_redirect_uri MUST be registered in the Okta app under
      // "Sign-out redirect URIs" (the wizard now shows this instruction).
      const params = new URLSearchParams({
        id_token_hint:           idToken,
        post_logout_redirect_uri: `http://localhost:${PORT}`,
        client_id:               config.clientId,
      })
      res.redirect(`https://${config.oktaDomain}/oauth2/default/v1/logout?${params}`)
    })
  })

  // If OIDC fails asynchronously (e.g. discovery 401), 'ready' never fires.
  // We still need to bind the server and start polling so config changes
  // can trigger a restart with corrected credentials.
  let started = false
  const bindServer = (label) => {
    if (started) return
    started = true
    server = app.listen(PORT, () => console.log(`\n🟩 Express Demo  →  http://localhost:${PORT}  ${label}\n`))
    startPolling(config)
  }

  oidc.on('error', err => {
    console.error('OIDC error:', err.message)
    bindServer('(OIDC error — check credentials)')
  })

  oidc.on('ready', () => bindServer(''))
}

// ── Poll config server for changes and restart when they arrive ───────────────
// Uses setInterval so it keeps ticking even while server.close() is draining.
// A hard 3 s timeout on server.close() prevents the restart from hanging when
// browsers have keep-alive connections open.
let pollInterval = null

function startPolling(startConfig) {
  // Cancel any previous poll loop before starting a new one
  if (pollInterval) { clearInterval(pollInterval); pollInterval = null }

  const startStr = JSON.stringify(startConfig)
  let restarting = false

  const doRestart = () => {
    if (restarting) return
    restarting = true
    clearInterval(pollInterval)
    pollInterval = null
    console.log('[express-demo] Config changed — restarting…')

    if (!server) { start(); return }

    let done = false
    const finish = () => {
      if (done) return
      done = true
      server = null
      start()
    }

    server.closeAllConnections?.()   // force-drain keep-alive sockets (Node 18.2+)
    server.close(finish)
    setTimeout(finish, 3000)         // hard timeout — restart even if .close() hangs
  }

  // Check immediately on first call, then every 2 s
  const check = async () => {
    if (restarting) return
    try {
      const cfg = await fetch(`${CONFIG_URL}/config/${SDK_ID}`).then(r => r.json())
      const hasCredentials = cfg.oktaDomain && cfg.clientId && cfg.clientSecret
      if (hasCredentials && JSON.stringify(cfg) !== startStr) doRestart()
    } catch { /* config server temporarily unavailable — keep polling */ }
  }

  check()
  pollInterval = setInterval(check, 2000)
}

start().catch(console.error)
