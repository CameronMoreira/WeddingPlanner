/**
 * Hair & makeup artists: Ottawa and GTA, from each artist's own published rate card.
 *
 * Researched Dec 2, 2026. Rate cards differ in what they bundle (trial, travel, lashes, tax), so every artist keeps
 * its sources and notes, and anything an artist doesn't publish is shown as an estimate. Benchmark: SalonsInCanada's
 * Oct 2026 survey of advertised rates puts the median bride day-of makeup at $207.50 in Toronto and $180 in Ottawa.
 */

type Range = [number, number]

export interface Services {
  hair?: Range
  makeup?: Range
  /** price when the same person gets both, if the artist prices it as a bundle */
  both?: Range
}

export interface StylistInfo {
  id: string
  name: string
  region: 'Ottawa' | 'GTA' | string
  area: string
  website: string
  bride: Services
  trial: Services & { included?: boolean }
  party: Services
  /** total travel for the team on the day */
  travel: Range
  travelNote: string
  /** extra charge if you need to start before their early-start cutoff */
  earlyStart?: Range
  earlyStartNote?: string
  minServices?: number
  minNote?: string
  includesHST: boolean
  /** rate card says it is for an earlier year */
  stale?: boolean
  notes: string[]
  sources: { label: string; url: string }[]
}

export const STYLISTS: StylistInfo[] = [
  // ---------------- Ottawa ----------------
  {
    id: 'jacquie-k',
    name: 'Jacquie K.',
    region: 'Ottawa',
    area: 'Ottawa, Montréal & Mont-Tremblant (mobile)',
    website: 'https://www.itsjacquiek.com/rates',
    bride: { hair: [200, 225], makeup: [200, 225] },
    trial: { hair: [175, 200], makeup: [175, 200] },
    party: { hair: [145, 145], makeup: [145, 145] },
    travel: [300, 450],
    travelNote: 'Flat $150 per artist in the Ottawa area (2–3 artists for a party this size)',
    minServices: 5,
    minNote: 'May–October on-site: 5 services or the dollar equivalent',
    includesHST: false,
    stale: true,
    notes: ['Low end = her team, high end = Jacquie herself', 'Lashes included', '50% non-refundable retainer', 'Rate card says "booking into 2024"; ask for 2027 prices'],
    sources: [{ label: 'Jacquie K. rates', url: 'https://www.itsjacquiek.com/rates' }],
  },
  {
    id: 'black-swan',
    name: 'Black Swan Beauty',
    region: 'Ottawa',
    area: 'Ottawa (mobile)',
    website: 'https://www.blackswanbeauty.ca/bridal-makeup',
    bride: { makeup: [250, 275] },
    trial: { makeup: [125, 125] },
    party: { makeup: [150, 175] },
    travel: [40, 80],
    travelNote: 'Travel fee from $40',
    minServices: 3,
    minNote: 'Saturdays May–October: minimum 3 services',
    includesHST: true,
    notes: [
      'Makeup prices on this page include tax; bride $250 for parties of 5+, $275 for up to 4, $325 alone',
      'Their hair prices are on a separate page and are estimated here from other Ottawa stylists',
      '15% off Monday–Thursday weddings',
    ],
    sources: [{ label: 'Black Swan bridal makeup', url: 'https://www.blackswanbeauty.ca/bridal-makeup' }],
  },
  {
    id: 'kelly',
    name: 'Hair and Makeup by Kelly',
    region: 'Ottawa',
    area: 'Ottawa (mobile)',
    website: 'http://hairandmakeupbykelly.ca/makeup-services-and-pricing',
    bride: { hair: [500, 500], makeup: [500, 500], both: [650, 650] },
    trial: { included: true },
    party: { hair: [150, 150], makeup: [150, 150] },
    travel: [30, 100],
    travelNote: '$1 per km round trip, per artist',
    minServices: 4,
    minNote: 'Bride rate requires at least 3 additional guest services',
    includesHST: false,
    stale: true,
    notes: [
      'Bride: $500 for hair or makeup including the preview; the second bride service is assumed at the $150 guest rate',
      'Extra lead artist $100 for larger groups',
      'Rate card says "booking into 2024"; ask for 2027 prices',
    ],
    sources: [{ label: 'Kelly — services & pricing', url: 'http://hairandmakeupbykelly.ca/makeup-services-and-pricing' }],
  },

  // ---------------- GTA ----------------
  {
    id: 'bridal-beauty',
    name: 'Bridal Beauty',
    region: 'GTA',
    area: 'Maple / Vaughan (mobile across the GTA)',
    website: 'https://bridalbeauty.ca/bridal-makeup-and-hair-cost/',
    bride: { hair: [220, 220], makeup: [220, 220] },
    trial: { hair: [150, 200], makeup: [150, 200] },
    party: { hair: [150, 150], makeup: [150, 150] },
    travel: [0, 150],
    travelNote: 'Free within 15 km of Vaughan (L4K) — covers the Vaughan venues; otherwise $1.60/km per artist plus parking',
    earlyStart: [0, 100],
    earlyStartNote: 'Extra for starts before 8 a.m. (amount not published)',
    includesHST: false,
    notes: ['Trial is $200 each, or $150 when booked with the wedding-day service', '10% off for groups of 4 or more (not applied here)', 'Evening hair change $150'],
    sources: [{ label: 'Bridal Beauty — cost', url: 'https://bridalbeauty.ca/bridal-makeup-and-hair-cost/' }],
  },
  {
    id: 'toronto-beauty-group',
    name: 'Toronto Beauty Group',
    region: 'GTA',
    area: 'Downtown Toronto studio (mobile)',
    website: 'https://www.torontobeautygroup.com/weddings',
    bride: { hair: [265, 265], makeup: [265, 265], both: [530, 580] },
    trial: { hair: [170, 170], makeup: [170, 170], both: [340, 340] },
    party: { hair: [150, 150], makeup: [150, 150], both: [300, 300] },
    travel: [0, 100],
    travelNote: 'Usually none downtown; may apply in North York, Etobicoke, Scarborough and the rest of the GTA; plus parking',
    earlyStart: [160, 320],
    earlyStartNote: '$80/hr per artist before 7 a.m. (2 artists, 1–2 hours)',
    minServices: 4,
    minNote: 'April–October: at least 2 people for hair & makeup, or 4–5 services',
    includesHST: false,
    notes: ['Bride $530 with a party, $580 with one other person, $700 alone', 'Previews are weekdays at their downtown studio'],
    sources: [{ label: 'Toronto Beauty Group weddings', url: 'https://www.torontobeautygroup.com/weddings' }],
  },
  {
    id: 'glam-mafia',
    name: 'The Glam Mafia',
    region: 'GTA',
    area: 'Toronto (mobile)',
    website: 'https://theglammafia.com/how-much-does-wedding-makeup-cost-in-toronto/',
    bride: { makeup: [300, 300], both: [500, 500] },
    trial: { hair: [250, 250], makeup: [250, 250], both: [400, 400] },
    party: { both: [300, 300] },
    travel: [30, 120],
    travelNote: '$1.50/km from the closest artist, plus parking',
    earlyStart: [50, 100],
    earlyStartNote: '+$50 before 7 a.m., +$100 before 5 a.m.',
    includesHST: false,
    notes: ['Bridal party hair-only and makeup-only prices not published (estimated at half the $300 bundle)', 'Airbrush +$60'],
    sources: [{ label: 'Glam Mafia 2026 pricing', url: 'https://theglammafia.com/how-much-does-wedding-makeup-cost-in-toronto/' }],
  },
]

export const BEAUTY_BENCHMARK = {
  label: 'SalonsInCanada, Oct 2026 — median advertised bride makeup',
  url: 'https://www.salonsincanada.ca/blog/how-much-does-bridal-makeup-cost-in-canada/',
  medians: { GTA: 207.5, Ottawa: 180 } as Record<string, number>,
}

export const HST = 0.13

export interface Party {
  brideHair: boolean
  brideMakeup: boolean
  trial: boolean
  /** attendants/moms getting both */
  both: number
  hairOnly: number
  makeupOnly: number
  /** you pay for attendants (otherwise they pay their own) */
  payForParty: boolean
  earlyStart: boolean
  tipPct: number
}

export const DEFAULT_PARTY: Party = {
  brideHair: true,
  brideMakeup: true,
  trial: true,
  both: 3,
  hairOnly: 1,
  makeupOnly: 0,
  payForParty: false,
  earlyStart: false,
  tipPct: 15,
}

export interface BeautyLine {
  label: string
  low: number
  high: number
  note?: string
  kind: 'item' | 'party' | 'subtotal' | 'tax' | 'total'
}

const mul = (r: Range, n: number): Range => [r[0] * n, r[1] * n]
const add = (a: Range, b: Range): Range => [a[0] + b[0], a[1] + b[1]]
const half = (r: Range): Range => [r[0] / 2, r[1] / 2]

/** region median for a missing single service, from the other artists in that region */
function regionFallback(region: string, key: 'hair' | 'makeup', who: 'bride' | 'party' | 'trial'): Range {
  // skip artists whose bride price is a package that bundles the trial; it would inflate a single-service estimate
  const vals = STYLISTS.filter((s) => s.region === region && !(who === 'bride' && s.trial.included))
    .map((s) => s[who][key] ?? (s[who].both ? half(s[who].both!) : undefined))
    .filter((x): x is Range => !!x)
  if (!vals.length) return [0, 0]
  return [Math.min(...vals.map((v) => v[0])), Math.max(...vals.map((v) => v[1]))]
}

function price(s: StylistInfo, who: 'bride' | 'party' | 'trial', hair: boolean, makeup: boolean): { r: Range; est: string[] } {
  const sv = s[who]
  const est: string[] = []
  if (!hair && !makeup) return { r: [0, 0], est }
  if (hair && makeup && sv.both) return { r: sv.both, est }
  const one = (k: 'hair' | 'makeup'): Range => {
    if (sv[k]) return sv[k]!
    if (sv.both) {
      est.push(`${k} estimated at half their bundle`)
      return half(sv.both)
    }
    est.push(`${k} not offered/published — estimated from other ${s.region} artists`)
    return regionFallback(s.region, k, who)
  }
  let r: Range = [0, 0]
  if (hair) r = add(r, one('hair'))
  if (makeup) r = add(r, one('makeup'))
  return { r, est }
}

const fmt = (r: Range) => (r[0] === r[1] ? `$${Math.round(r[0])}` : `$${Math.round(r[0])}–$${Math.round(r[1])}`)

export function beautyBreakdown(s: StylistInfo, p: Party) {
  const lines: BeautyLine[] = []
  const bride = price(s, 'bride', p.brideHair, p.brideMakeup)
  lines.push({ label: 'Bride — wedding day', low: bride.r[0], high: bride.r[1], note: bride.est.join('; ') || undefined, kind: 'item' })

  if (p.trial) {
    if (s.trial.included) lines.push({ label: 'Trial', low: 0, high: 0, note: 'Included in the bride price', kind: 'item' })
    else {
      const t = price(s, 'trial', p.brideHair, p.brideMakeup)
      lines.push({ label: 'Trial', low: t.r[0], high: t.r[1], note: t.est.join('; ') || undefined, kind: 'item' })
    }
  }

  const partyLines: [string, number, boolean, boolean][] = [
    ['hair & makeup', p.both, true, true],
    ['hair only', p.hairOnly, true, false],
    ['makeup only', p.makeupOnly, false, true],
  ]
  let services = (p.brideHair ? 1 : 0) + (p.brideMakeup ? 1 : 0)
  for (const [label, n, h, m] of partyLines) {
    if (!n) continue
    const pr = price(s, 'party', h, m)
    const r = mul(pr.r, n)
    services += n * ((h ? 1 : 0) + (m ? 1 : 0))
    lines.push({ label: `Bridal party — ${label} × ${n}`, low: r[0], high: r[1], note: [`${fmt(pr.r)} each`, ...pr.est].join('; '), kind: 'party' })
  }

  if (s.minServices && services < s.minServices) {
    const per = price(s, 'party', true, false).r
    const r = mul(per, s.minServices - services)
    lines.push({ label: `Minimum top-up (${s.minServices - services} service${s.minServices - services > 1 ? 's' : ''})`, low: r[0], high: r[1], note: s.minNote, kind: 'item' })
  }

  lines.push({ label: 'Travel / on-location', low: s.travel[0], high: s.travel[1], note: s.travelNote, kind: 'item' })
  if (p.earlyStart) {
    const e = s.earlyStart ?? [0, 0]
    lines.push({ label: 'Early start', low: e[0], high: e[1], note: s.earlyStartNote ?? 'No early-start fee published', kind: 'item' })
  }

  // what you pay: party services only if you're covering them
  const counted = lines.filter((l) => l.kind === 'item' || (l.kind === 'party' && p.payForParty))
  const sum = (ls: BeautyLine[], k: 'low' | 'high') => ls.reduce((a, l) => a + l[k], 0)
  const subLow = sum(counted, 'low')
  const subHigh = sum(counted, 'high')
  // tax: artists that include it only add tax on the estimated parts (keep it simple: none)
  const hst: Range = s.includesHST ? [0, 0] : [subLow * HST, subHigh * HST]
  // tip on pre-tax services, excluding travel/early start
  const svcLow = sum(counted.filter((l) => !/Travel|Early/.test(l.label)), 'low')
  const svcHigh = sum(counted.filter((l) => !/Travel|Early/.test(l.label)), 'high')
  const tip: Range = [(svcLow * p.tipPct) / 100, (svcHigh * p.tipPct) / 100]

  const partyTotal = sum(
    lines.filter((l) => l.kind === 'party'),
    'low',
  )
  const partyTotalHigh = sum(
    lines.filter((l) => l.kind === 'party'),
    'high',
  )

  const low = subLow + hst[0] + tip[0]
  const high = subHigh + hst[1] + tip[1]
  const r = (n: number) => Math.round(n)
  return {
    lines: [
      ...lines.map((l) => ({ ...l, low: r(l.low), high: r(l.high) })),
      { label: p.payForParty ? 'Subtotal before tax' : 'Your subtotal before tax (party pays their own)', low: r(subLow), high: r(subHigh), kind: 'subtotal' as const },
      { label: 'HST (13%)', low: r(hst[0]), high: r(hst[1]), note: s.includesHST ? 'Their prices include tax' : undefined, kind: 'tax' as const },
      { label: `Tip (${p.tipPct}%)`, low: r(tip[0]), high: r(tip[1]), note: 'On services, before tax; customary but optional', kind: 'tax' as const },
      { label: 'You pay', low: r(low), high: r(high), kind: 'total' as const },
    ],
    low: r(low),
    high: r(high),
    /** what each bridal-party member pays on average if they pay their own (incl. tax, not tip) */
    partyEach: [partyTotal, partyTotalHigh].map((x) => {
      const n = p.both + p.hairOnly + p.makeupOnly
      return n ? r((x * (s.includesHST ? 1 : 1 + HST)) / n) : 0
    }) as Range,
  }
}
