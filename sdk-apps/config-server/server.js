#!/usr/bin/env node
/**
 * Okta SDK Explorer — Shared Config Server
 * Runs on port 3099. No external dependencies — pure Node.js built-ins.
 *
 * Config is stored NAMESPACED by SDK ID so each demo app has its own
 * independent credentials:
 *   { "okta-react": { clientId, oktaDomain, ... },
 *     "nodejs-express": { clientId, clientSecret, oktaDomain, ... }, ... }
 *
 * Endpoints:
 *   GET  /config              → full namespaced config object
 *   GET  /config/:sdkId       → config for one SDK  (e.g. /config/okta-react)
 *   POST /config              → save/update one SDK's config
 *                               body: { sdkId, oktaDomain, clientId, ... }
 *   GET  /config/stream       → SSE — pushes full namespaced config on every change
 *   GET  /health              → { ok: true, clients: N }
 */

const http = require('http')
const fs   = require('fs')
const path = require('path')

const PORT        = 3099
const CONFIG_FILE = path.join(__dirname, '../../okta-config.json')

// ── State ──────────────────────────────────────────────────────────────────
// config is { [sdkId]: { oktaDomain, clientId, ... } }
let config = {}
let sseClients = []

// Load saved config, migrating from the old flat format if needed
if (fs.existsSync(CONFIG_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'))
    // Old flat format had oktaDomain at the top level — discard it
    if (saved && typeof saved === 'object' && !saved.oktaDomain) {
      config = saved
    } else if (saved.oktaDomain) {
      console.warn('[config] Discarding old flat config — SDK configs are now stored per-SDK')
    }
  } catch (e) { console.warn('Could not parse saved config:', e.message) }
}

// ── Helpers ────────────────────────────────────────────────────────────────
function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function json(res, status, body) {
  res.setHeader('Content-Type', 'application/json')
  res.writeHead(status)
  res.end(JSON.stringify(body))
}

function broadcast() {
  const msg = `data: ${JSON.stringify(config)}\n\n`
  sseClients = sseClients.filter(client => {
    try { client.write(msg); return true } catch { return false }
  })
  console.log(`[config] broadcasted to ${sseClients.length} client(s)`)
}

// ── Server ─────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  cors(res)

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  // GET /health
  if (req.url === '/health' && req.method === 'GET') {
    return json(res, 200, { ok: true, clients: sseClients.length })
  }

  // GET /config/stream  (SSE — must be checked before /config/:sdkId)
  if (req.url === '/config/stream' && req.method === 'GET') {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')
    res.writeHead(200)
    res.write(`data: ${JSON.stringify(config)}\n\n`)

    const ping = setInterval(() => {
      try { res.write(': ping\n\n') } catch { clearInterval(ping) }
    }, 25_000)

    sseClients.push(res)
    console.log(`[config] SSE client connected (total: ${sseClients.length})`)

    req.on('close', () => {
      clearInterval(ping)
      sseClients = sseClients.filter(c => c !== res)
      console.log(`[config] SSE client disconnected (total: ${sseClients.length})`)
    })
    return
  }

  // GET /config/:sdkId  — return one SDK's config
  const sdkMatch = req.url?.match(/^\/config\/([^/]+)$/)
  if (sdkMatch && req.method === 'GET') {
    const sdkId = decodeURIComponent(sdkMatch[1])
    return json(res, 200, config[sdkId] ?? {})
  }

  // GET /config  — return full namespaced config
  if (req.url === '/config' && req.method === 'GET') {
    return json(res, 200, config)
  }

  // POST /config  — save one SDK's config
  // Body: { sdkId: 'okta-react', oktaDomain: '...', clientId: '...', ... }
  if (req.url === '/config' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      try {
        const { sdkId, ...sdkConfig } = JSON.parse(body)
        if (!sdkId) return json(res, 400, { error: 'sdkId is required' })

        // Derive issuer if not provided
        if (sdkConfig.oktaDomain && !sdkConfig.issuer) {
          sdkConfig.issuer = `https://${sdkConfig.oktaDomain}/oauth2/default`
        }

        config[sdkId] = { ...config[sdkId], ...sdkConfig }
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2))
        broadcast()
        return json(res, 200, { ok: true })
      } catch (e) {
        return json(res, 400, { error: e.message })
      }
    })
    return
  }

  json(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
  console.log(`\n🔧 Okta Config Server  →  http://localhost:${PORT}`)
  console.log(`   GET  /config              full namespaced config`)
  console.log(`   GET  /config/:sdkId       one SDK's config`)
  console.log(`   POST /config              { sdkId, ...fields }`)
  console.log(`   GET  /config/stream       SSE live updates\n`)
})
