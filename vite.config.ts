import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import nodemailer from 'nodemailer'
import { createPreviewer } from './server/preview.ts'
import type { IncomingMessage, ServerResponse } from 'node:http'

/**
 * Tiny local API that runs inside the Vite dev server:
 *   GET  /api/state      -> load saved plan from data/plan.json
 *   PUT  /api/state      -> save plan to data/plan.json
 *   GET  /api/email/status -> which senders are configured (Gmail SMTP and/or Resend)
 *   POST /api/email/send -> send individual emails via the chosen provider
 *   GET  /api/preview?url= -> photos, description, prices and PDFs from a venue's website
 * Nothing here is exposed beyond your own machine (dev server binds to localhost).
 */
function weddingApi(env: Record<string, string>): Plugin {
  const dataDir = path.resolve(process.cwd(), 'data')
  const stateFile = path.join(dataDir, 'plan.json')
  const preview = createPreviewer(dataDir)

  const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)
  const transporter = smtpReady
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT || 465),
        secure: Number(env.SMTP_PORT || 465) === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
    : null
  const resendReady = Boolean(env.RESEND_API_KEY && env.RESEND_FROM)

  const sendResend = async (m: { to: string; subject: string; body: string }, fromName?: string, replyTo?: string) => {
    const from = fromName && !env.RESEND_FROM.includes('<') ? `${fromName.replace(/"/g, '')} <${env.RESEND_FROM}>` : env.RESEND_FROM
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.body, reply_to: replyTo || undefined }),
    })
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`)
  }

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
          if (url === '/api/preview' && req.method === 'GET') {
            const q = new URL(req.url!, 'http://localhost').searchParams
            return json(res, 200, await preview(q.get('url') ?? '', q.get('refresh') === '1'))
          }
          if (url === '/api/email/status' && req.method === 'GET') {
            const providers = [
              ...(smtpReady ? [{ id: 'smtp', label: 'Gmail', from: env.SMTP_USER }] : []),
              ...(resendReady ? [{ id: 'resend', label: 'Resend', from: env.RESEND_FROM }] : []),
            ]
            return json(res, 200, { providers })
          }
          if (url === '/api/email/send' && req.method === 'POST') {
            const { messages, fromName, replyTo, provider = 'smtp' } = JSON.parse(await readBody(req)) as {
              messages: { to: string; subject: string; body: string }[]
              fromName?: string
              replyTo?: string
              provider?: 'smtp' | 'resend'
            }
            if (provider === 'smtp' && !transporter) return json(res, 400, { error: 'Gmail SMTP not configured. See .env.example.' })
            if (provider === 'resend' && !resendReady) return json(res, 400, { error: 'Resend not configured. See .env.example.' })
            const results: { to: string; ok: boolean; error?: string }[] = []
            for (const m of messages) {
              try {
                if (provider === 'resend') await sendResend(m, fromName, replyTo)
                else await transporter!.sendMail({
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
    // GitHub Pages serves the site from /<repo>/; set by the deploy workflow
    base: process.env.PAGES_BASE || '/',
    plugins: [react(), weddingApi(env)],
    server: { host: 'localhost', port: 5317 },
  }
})
