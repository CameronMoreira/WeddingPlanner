/**
 * Builds the map page's data from the spreadsheet: docs/Venue Costs.xlsx -> src/data/venue-map.json
 *
 *   npm run sync:venues
 *
 * Coordinates come from OpenStreetMap's Nominatim (free, max 1 request/second) and are cached in
 * src/data/geocodes.json, so only new or changed addresses are looked up. To move a pin by hand, edit its
 * entry there and set "precision": "manual". The deploy workflow runs this too, so pushing an edited
 * spreadsheet is enough to update the live map.
 */
import fs from 'node:fs'
import { readXlsx } from './read-xlsx.ts'

const XLSX = 'docs/Venue Costs.xlsx'
const CACHE = 'src/data/geocodes.json'
const OUT = 'src/data/venue-map.json'

type Precision = 'address' | 'name' | 'street' | 'area' | 'manual'
interface Geocode {
  lat: number
  lon: number
  precision: Precision
  matched: string
}

const { Venues: ws, Assumptions: assumptions } = readXlsx(XLSX)
if (!ws || !assumptions) throw new Error(`${XLSX} needs "Venues" and "Assumptions" sheets`)

const num = (t: string): number | undefined => {
  const n = t.replace(/[$,\s]/g, '')
  return n && Number.isFinite(Number(n)) ? Number(n) : undefined
}
/** only web and mail links may reach the page */
const safeLink = (u: string) => (/^(https?:\/\/|mailto:)/i.test(u) ? u : undefined)
const link = (ref: string) => safeLink(ws.link(ref)) ?? safeLink(ws.value(ref))

const hst = num(assumptions.value('B3')) ?? 0.13
const service = num(assumptions.value('B4')) ?? 0.18
const guests = num(assumptions.value('B5')) ?? 65

// columns are found by header, so reordering them in Excel is safe
const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const col = (start: string) => {
  const hit = letters.find((l) => ws.value(l + '1').toLowerCase().startsWith(start))
  if (!hit) throw new Error(`Column starting "${start}" not found in ${XLSX}`)
  return hit
}
const C = {
  name: col('venue name'),
  region: col('region'),
  address: col('address'),
  price: col('price per person (saturday'),
  room: col('venue room flat fee'),
  site: col('link to website'),
  notes: col('notes'),
  source: col('price source'),
  contact: col('wedding contact'),
  basis: col('price basis'),
}

const cache: Record<string, Geocode> = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {}

let last = 0
async function lookup(q: string) {
  const wait = last + 1100 - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  last = Date.now()
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&countrycodes=ca&viewbox=-81.2,45.7,-74.9,42.7&bounded=1&q=${encodeURIComponent(q)}`
  const r = await fetch(url, { headers: { 'User-Agent': 'venue-map-sync/1.0' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`Geocoder returned HTTP ${r.status}`)
  const [hit] = (await r.json()) as { lat: string; lon: string; display_name: string; address: Record<string, string> }[]
  return hit
}

async function geocode(name: string, address: string): Promise<Geocode | undefined> {
  const pt = (h: { lat: string; lon: string; display_name: string }, precision: Precision): Geocode => ({
    lat: Number(Number(h.lat).toFixed(6)),
    lon: Number(Number(h.lon).toFixed(6)),
    precision,
    matched: h.display_name,
  })
  const shortName = name.replace(/\s*\(.*?\)/g, '').trim()
  const clean = address
    .replace(/\s*\(.*?\)/g, '')
    .replace(/,\s*(unit\s+\S+|\d+\w*\s+floor)/gi, '')
    .replace(/\s+[A-Z]\d[A-Z]\s*\d[A-Z]\d$/, '')
  const parts = clean.split(',').map((s) => s.trim())
  const town = parts.length > 1 ? parts[parts.length - 2] : parts[0]

  let street: Geocode | undefined
  if (/^\d/.test(clean)) {
    const hit = await lookup(clean)
    if (hit?.address.house_number) return pt(hit, 'address')
    if (hit?.address.road) street = pt(hit, 'street')
  }
  const byName = await lookup(`${shortName}, ${town || 'Ontario'}`)
  if (byName) return pt(byName, 'name')
  if (street) return street
  const area = town ? await lookup(`${town}, Ontario`) : undefined
  return area && pt(area, 'area')
}

const venues = []
const missing: string[] = []
for (let r = 2; r <= ws.lastRow; r++) {
  const name = ws.value(C.name + r)
  if (!name) continue
  const address = ws.value(C.address + r)
  const key = `${name} | ${address}`
  if (!cache[key]) {
    try {
      const g = await geocode(name, address)
      if (g) cache[key] = g
      console.log(`${g ? g.precision.padEnd(8) : 'NONE    '} ${name}${g ? ` -> ${g.matched}` : ''}`)
    } catch (e) {
      console.warn(`FAILED   ${name}: ${(e as Error).message}`)
    }
  }
  const g = cache[key]
  if (!g) missing.push(name)
  const contact = ws.value(C.contact + r)
  venues.push({
    name,
    region: ws.value(C.region + r) || 'Other',
    address,
    price: num(ws.value(C.price + r)),
    basis: ws.value(C.basis + r) || undefined,
    roomFee: num(ws.value(C.room + r)),
    website: link(C.site + r),
    notes: ws.value(C.notes + r),
    source: link(C.source + r),
    contact: contact || undefined,
    contactLink: link(C.contact + r) ?? (/^\S+@\S+$/.test(contact) ? `mailto:${contact}` : undefined),
    lat: g?.lat,
    lon: g?.lon,
    /** false when the pin marks the street or town rather than the building */
    exact: g ? g.precision !== 'street' && g.precision !== 'area' : undefined,
  })
}

fs.writeFileSync(CACHE, JSON.stringify(cache, null, 1) + '\n')
fs.writeFileSync(OUT, JSON.stringify({ hst, service, guests, venues }, null, 1) + '\n')
console.log(`\n${venues.length} venues, ${venues.length - missing.length} with a map pin.`)
if (missing.length) console.warn(`No location found for: ${missing.join(', ')}`)
