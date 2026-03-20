#!/usr/bin/env node
/**
 * Okta SDK Explorer — Shared Config Server
 * Runs on port 3099. No external dependencies — pure Node.js built-ins.
 *
 * Endpoints:
 *   GET  /config         → returns current config JSON
 *   POST /config         → saves config, broadcasts to all SSE subscribers
 *   GET  /config/stream  → SSE stream; pushes config on every change
 *   GET  /health         → {"ok":true}
 */

const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 3099
const CONFIG_FILE = path.join(__dirname, '../../okta-config.json')

// ── State ──────────────────────────────────────────────────────────────────
let config = {}
let sseClients = []

if (fs.existsSync(CONFIG_FILE)) {
  try { config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) }
  catch (e) { console.warn('Could not parse saved config:', e.message) }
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
    try { client.write(msg); return true }
    catch { return false }
  })
  console.log(`[config] broadcasted to ${sseClients.length} client(s)`)
}

// ── Server ─────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  cors(res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  // ── GET /health ──────────────────────────────────────────────────────────
  if (req.url === '/health' && req.method === 'GET') {
    return json(res, 200, { ok: true, clients: sseClients.length })
  }

  // ── GET /config ──────────────────────────────────────────────────────────
  if (req.url === '/config' && req.method === 'GET') {
    return json(res, 200, config)
  }

  // ── GET /config/stream (SSE) ─────────────────────────────────────────────
  if (req.url === '/config/stream' && req.method === 'GET') {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no') // nginx proxy support
    res.writeHead(200)

    // Send current config immediately on connect
    res.write(`data: ${JSON.stringify(config)}\n\n`)

    // Keepalive ping every 25 s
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

  // ── POST /config ─────────────────────────────────────────────────────────
  if (req.url === '/config' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      try {
        const incoming = JSON.parse(body)
        config = { ...config, ...incoming }

        // Derive issuer if not set
        if (config.oktaDomain && !config.issuer) {
          config.issuer = `https://${config.oktaDomain}/oauth2/default`
        }

        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2))
        broadcast()
        return json(res, 200, { ok: true, config })
      } catch (e) {
        return json(res, 400, { error: e.message })
      }
    })
    return
  }

  // ── 404 ───────────────────────────────────────────────────────────────────
  json(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
  console.log(`\n🔧 Okta Config Server  →  http://localhost:${PORT}`)
  console.log(`   GET  /config        current config`)
  console.log(`   POST /config        update & broadcast`)
  console.log(`   GET  /config/stream SSE live updates\n`)
})
