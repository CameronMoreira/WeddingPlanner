import fs from 'node:fs'
import path from 'node:path'

/**
 * "First glance" preview of a venue website, like a link preview:
 * fetches the homepage (plus its weddings page if one is linked) and extracts
 * photos, title, description, per-person price mentions and package/menu PDFs.
 * Images are returned as URLs on the venue's site and displayed from there; nothing is downloaded.
 * Results are cached in data/previews.json for 7 days.
 */

export interface SitePreview {
  url: string
  title: string
  description: string
  images: string[]
  prices: string[]
  documents: { label: string; url: string }[]
  weddingPage?: string
  fetchedAt: string
  error?: string
}

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const WEEK = 7 * 86400000

function isPublicHttpUrl(raw: string) {
  try {
    const u = new URL(raw)
    if (!/^https?:$/.test(u.protocol)) return false
    const h = u.hostname
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.localhost')) return false
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.startsWith('[')) return false
    return true
  } catch {
    return false
  }
}

async function getHtml(url: string) {
  const r = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml' },
    redirect: 'follow',
    signal: AbortSignal.timeout(10000),
  })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const html = (await r.text()).slice(0, 2_000_000)
  return { html, finalUrl: r.url || url }
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

const meta = (html: string, key: string) => {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, 'i')
  const tag = html.match(re)?.[0]
  return tag ? decode(tag.match(/content=["']([^"']*)["']/i)?.[1] ?? '') : ''
}

function abs(src: string, base: string) {
  if (!src || !src.trim()) return ''
  try {
    return new URL(decode(src.trim()), base).toString()
  } catch {
    return ''
  }
}

function extractImages(html: string, base: string) {
  const out: string[] = []
  const push = (u: string) => {
    if (!u || out.includes(u) || u === base || u.replace(/\/$/, '') === base.replace(/\/$/, '')) return
    if (!/^https?:/.test(u)) return
    if (/\.svg(\?|$)|\.gif(\?|$)|logo|icon|favicon|sprite|pixel|spacer|placeholder|captcha|blur|badge|avatar|banner-ad|facebook\.com|google|doubleclick|wpcf7|emoji|flag|\/\.tmb\/|\/bgs\/|parastorage\.com/i.test(u)) return
    out.push(u)
  }
  push(abs(meta(html, 'og:image'), base))
  push(abs(meta(html, 'twitter:image'), base))
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0]
    const srcset = tag.match(/\s(?:data-)?srcset=["']([^"']+)["']/i)?.[1]
    let src = tag.match(/\s(?:data-src|data-lazy-src|data-original|src)=["']([^"']+)["']/i)?.[1] ?? ''
    if (srcset) {
      // take the largest candidate
      const cands = srcset.split(',').map((c) => c.trim().split(/\s+/))
      const best = cands.sort((a, b) => parseInt(b[1] || '0') - parseInt(a[1] || '0'))[0]
      if (best?.[0]) src = best[0]
    }
    const w = parseInt(tag.match(/\swidth=["']?(\d+)/i)?.[1] ?? '0')
    if (w && w < 200) continue
    if (src.startsWith('data:')) continue
    push(abs(src, base))
  }
  // CSS background images (common on Squarespace/Wix/WordPress page builders)
  for (const m of html.matchAll(/background-image:\s*url\((['"]?)([^'")]+)\1\)/gi)) push(abs(m[2], base))
  return out
}

function textOf(html: string) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ')
}

function extractPrices(text: string) {
  const out: string[] = []
  const re = /\$\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})?\s*(?:\+\s*)?(?:per person|per guest|\/\s?person|\/\s?guest|pp\b|p\.p\.|per head)/gi
  for (const m of text.matchAll(re)) {
    const start = Math.max(0, (m.index ?? 0) - 70)
    const snippet = text.slice(start, (m.index ?? 0) + m[0].length + 50).trim()
    const clean = '…' + snippet.replace(/^\S*\s/, '') + '…'
    if (!out.some((o) => o.includes(m[0]))) out.push(clean)
    if (out.length >= 6) break
  }
  return out
}

function extractDocs(html: string, base: string) {
  const docs: { label: string; url: string }[] = []
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+\.pdf[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const url = abs(m[1], base)
    const label = textOf(m[2]).trim() || decodeURIComponent(url.split('/').pop() || 'PDF')
    if (/wedding|package|menu|pric|brochure|banquet|catering/i.test(url + ' ' + label) && !docs.some((d) => d.url === url))
      docs.push({ label: label.slice(0, 80), url })
  }
  return docs.slice(0, 6)
}

function findWeddingPage(html: string, base: string) {
  const host = new URL(base).host
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>/gi)) {
    const u = abs(m[1], base)
    if (!u || u.endsWith('.pdf')) continue
    try {
      const p = new URL(u)
      if (p.host === host && /wedding/i.test(p.pathname) && p.pathname.length > 1) return p.toString()
    } catch {
      /* ignore */
    }
  }
  return undefined
}

export function createPreviewer(dataDir: string) {
  const cacheFile = path.join(dataDir, 'previews.json')
  let cache: Record<string, SitePreview> = {}
  try {
    cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'))
  } catch {
    /* empty */
  }
  const save = () => {
    fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(cacheFile, JSON.stringify(cache))
  }
  const inflight = new Map<string, Promise<SitePreview>>()

  async function build(url: string): Promise<SitePreview> {
    const home = await getHtml(url)
    const weddingPage = findWeddingPage(home.html, home.finalUrl)
    let wedding: { html: string; finalUrl: string } | null = null
    if (weddingPage && weddingPage !== home.finalUrl) {
      try {
        wedding = await getHtml(weddingPage)
      } catch {
        wedding = null
      }
    }
    const pages = wedding ? [wedding, home] : [home]
    // photos first: JPG/WebP/CDN images usually are photos; PNGs are often logos or graphics
    const words = /wedding|bride|groom|ceremony|reception|ballroom|hall|venue|dinner|table|couple|garden|room|event/i
    const score = (u: string) => (words.test(u.split('/').pop() ?? '') ? -1 : 0) + (/\.(jpe?g|webp|avif)(\?|$)|squarespace-cdn|wixstatic|framerusercontent|cloudinary|imgix/i.test(u) ? 0 : /\.png(\?|$)/i.test(u) ? 2 : 1)
    const images = [...new Set(pages.flatMap((p) => extractImages(p.html, p.finalUrl)))]
      .map((u, i) => ({ u, i }))
      .sort((a, b) => score(a.u) - score(b.u) || a.i - b.i)
      .map((x) => x.u)
      .slice(0, 12)
    const prices = [...new Set(pages.flatMap((p) => extractPrices(textOf(p.html))))].slice(0, 6)
    const documents = pages.flatMap((p) => extractDocs(p.html, p.finalUrl)).filter((d, i, a) => a.findIndex((x) => x.url === d.url) === i)
    const description =
      meta(wedding?.html ?? '', 'og:description') ||
      meta(wedding?.html ?? '', 'description') ||
      meta(home.html, 'og:description') ||
      meta(home.html, 'description')
    const title = meta(home.html, 'og:site_name') || decode(home.html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? '').trim()
    return { url, title, description, images, prices, documents, weddingPage: wedding ? weddingPage : undefined, fetchedAt: new Date().toISOString() }
  }

  return async function preview(url: string, refresh = false): Promise<SitePreview> {
    if (!isPublicHttpUrl(url)) return { url, title: '', description: '', images: [], prices: [], documents: [], fetchedAt: new Date().toISOString(), error: 'Invalid URL' }
    const hit = cache[url]
    if (hit && !refresh && Date.now() - new Date(hit.fetchedAt).getTime() < WEEK && !hit.error) return hit
    if (inflight.has(url)) return inflight.get(url)!
    const p = build(url)
      .catch((e: Error) => ({ url, title: '', description: '', images: [], prices: [], documents: [], fetchedAt: new Date().toISOString(), error: e.message }))
      .then((r) => {
        cache[url] = r
        save()
        inflight.delete(url)
        return r
      })
    inflight.set(url, p)
    return p
  }
}
