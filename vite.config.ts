import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import nodemailer from 'nodemailer'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * Tiny local API that runs inside the Vite dev server:
 *   GET  /api/state      -> load saved plan from data/plan.json
 *   PUT  /api/state      -> save plan to data/plan.json
 *   GET  /api/email/status -> is SMTP configured?
 *   POST /api/email/send -> send individual emails via SMTP (Gmail app password etc.)
 * Nothing here is exposed beyond your own machine (dev server binds to localhost).
 */
function weddingApi(env: Record<string, string>): Plugin {
  const dataDir = path.resolve(process.cwd(), 'data')
  const stateFile = path.join(dataDir, 'plan.json')

  const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)
  const transporter = smtpReady
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT || 465),
        secure: Number(env.SMTP_PORT || 465) === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
    : null

  const readBody = (req: IncomingMessage) =>
    new Promise<string>((resolve, reject) => {
      let data = ''
      req.on('data', (c) => (data += c))
      req.on('end', () => resolve(data))
      req.on('error', reject)
    })

  const json = (res: ServerResponse, code: number, body: unknown) => {
    res.statusCode = code
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(body))
  }

  return {
    name: 'wedding-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0]
        try {
          if (url === '/api/state' && req.method === 'GET') {
            if (!fs.existsSync(stateFile)) return json(res, 200, null)
            return json(res, 200, JSON.parse(fs.readFileSync(stateFile, 'utf8')))
          }
          if (url === '/api/state' && req.method === 'PUT') {
            const body = await readBody(req)
            JSON.parse(body) // validate
            fs.mkdirSync(dataDir, { recursive: true })
            fs.writeFileSync(stateFile + '.tmp', body)
            fs.renameSync(stateFile + '.tmp', stateFile)
            return json(res, 200, { ok: true })
          }
          if (url === '/api/email/status' && req.method === 'GET') {
            return json(res, 200, { configured: smtpReady, from: smtpReady ? env.SMTP_USER : null })
          }
          if (url === '/api/email/send' && req.method === 'POST') {
            if (!transporter) return json(res, 400, { error: 'SMTP not configured. See .env.example.' })
            const { messages, fromName, replyTo } = JSON.parse(await readBody(req)) as {
              messages: { to: string; subject: string; body: string }[]
              fromName?: string
              replyTo?: string
            }
            const results: { to: string; ok: boolean; error?: string }[] = []
            for (const m of messages) {
              try {
                await transporter.sendMail({
                  from: fromName ? `"${fromName.replace(/"/g, '')}" <${env.SMTP_USER}>` : env.SMTP_USER,
                  replyTo: replyTo || undefined,
                  to: m.to,
                  subject: m.subject,
                  text: m.body,
                })
                results.push({ to: m.to, ok: true })
              } catch (e) {
                results.push({ to: m.to, ok: false, error: (e as Error).message })
              }
              // gentle pacing so providers don't flag a burst as spam
              await new Promise((r) => setTimeout(r, 1200))
            }
            return json(res, 200, { results })
          }
        } catch (e) {
          return json(res, 500, { error: (e as Error).message })
        }
        next()
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), weddingApi(env)],
    server: { host: 'localhost', port: 5317 },
  }
})
