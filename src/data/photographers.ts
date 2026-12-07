/**
 * Wedding photographers: Ottawa and GTA, from each photographer's own published packages.
 *
 * Researched Dec 6, 2026. Packages bundle different things (hours, second shooter, engagement session, album), so the
 * breakdown builds the same coverage from each photographer's price list: it picks whichever of their packages is
 * cheapest once missing add-ons are priced in. Anything a photographer doesn't publish is estimated and labelled.
 * Market context: Parallax Studios' 2026 Ottawa guide puts professional 6–8 hour coverage at $2,500–$4,500 before HST
 * and says the same tier runs 20–30% higher in Toronto; Jo Anto's 2027 Toronto guide puts 8 hours with one
 * photographer at $2,500–$5,000.
 */

type Range = [number, number]

export interface PhotoPackage {
  name: string
  hours: number
  price: Range
  second?: boolean
  engagement?: boolean
  album?: boolean
}

export interface PhotographerInfo {
  id: string
  name: string
  region: 'Ottawa' | 'GTA' | string
  area: string
  website: string
  packages: PhotoPackage[]
  extraHour?: number
  /** second photographer: flat price by package hours, or per hour */
  second?: { byHours?: Record<number, number>; perHour?: number; flat?: number }
  engagement?: number
  album?: Range
  hst: 'extra' | 'included' | 'unstated'
  /** year(s) the price list is for */
  priceYear: string
  notes: string[]
  sources: { label: string; url: string }[]
}

export const PHOTOGRAPHERS: PhotographerInfo[] = [
  // ---------------- Ottawa ----------------
  {
    id: 'theo-tse',
    name: 'Theo Tse Photography',
    region: 'Ottawa',
    area: 'Ottawa & Ontario',
    website: 'https://theotse.com/package',
    packages: [
      { name: '4 hours', hours: 4, price: [1800, 1800] },
      { name: '6 hours', hours: 6, price: [2400, 2400] },
      { name: '8 hours + engagement', hours: 8, price: [2800, 3000], engagement: true },
      { name: '10 hours + engagement', hours: 10, price: [3600, 3600], engagement: true },
    ],
    extraHour: 400,
    second: { byHours: { 4: 400, 6: 500, 8: 700, 10: 800 } },
    engagement: 300,
    hst: 'unstated',
    priceYear: '2027–2028 dates',
    notes: ['The page shows both $2,800 and $3,000 for the 8-hour package', 'Album not offered on the price page'],
    sources: [{ label: 'Theo Tse packages', url: 'https://theotse.com/package' }],
  },
  {
    id: 'kristin-irvine',
    name: 'Kristin Irvine Photography',
    region: 'Ottawa',
    area: 'Kemptville & Ottawa',
    website: 'https://www.kristinirvine.ca/wedding-photography/',
    packages: [
      { name: 'Silver — 6 hours', hours: 6, price: [2700, 2700] },
      { name: 'Gold — 8 hours, 2 photographers + engagement', hours: 8, price: [3600, 3600], second: true, engagement: true },
      { name: 'Platinum — 10 hours, 2 photographers + engagement', hours: 10, price: [4500, 4500], second: true, engagement: true },
    ],
    extraHour: 450,
    second: { flat: 300 },
    hst: 'unstated',
    priceYear: 'undated',
    notes: ['Custom coverage from $450/hour', 'Second photographer +$300 on the 6-hour package', 'Full printing rights included'],
    sources: [{ label: 'Kristin Irvine packages', url: 'https://www.kristinirvine.ca/wedding-photography/' }],
  },
  {
    id: 'christophe-viseux',
    name: 'Christophe Viseux',
    region: 'Ottawa',
    area: 'Ottawa (also travels to Toronto/GTA)',
    website: 'https://christopheviseux.ca/wedding-photography-packages/',
    packages: [
      { name: 'Intimate — 3 hours', hours: 3, price: [2400, 2400] },
      { name: 'Six hours', hours: 6, price: [3200, 3200] },
      { name: 'Eight hours', hours: 8, price: [3800, 3800] },
      { name: 'Ten hours', hours: 10, price: [4500, 4500] },
    ],
    hst: 'extra',
    priceYear: '2027–2028 dates',
    notes: ['Prices are "from"', 'Engagement session, extra hour and second photographer are offered but not priced (estimated here)', 'About 300 edited images for a full day; French or English'],
    sources: [{ label: 'Christophe Viseux packages', url: 'https://christopheviseux.ca/wedding-photography-packages/' }],
  },
  {
    id: 'amy-godin',
    name: 'Amy Godin Photography',
    region: 'Ottawa',
    area: 'Ottawa',
    website: 'https://www.amygodin.ca/Ottawa-Wedding-Investment/',
    packages: [
      { name: 'Petite — 4 hours', hours: 4, price: [2400, 2400] },
      { name: 'Classic — 6 hours', hours: 6, price: [3600, 3600] },
      { name: 'Deluxe — 10 hours', hours: 10, price: [5500, 5500] },
    ],
    hst: 'extra',
    priceYear: '2026 & 2027',
    notes: ['One photographer (Amy) in every package', 'Her 2025 clients spent $3,600 on average', 'Highlights in 24 hours, full gallery in 14 days'],
    sources: [{ label: 'Amy Godin pricing', url: 'https://www.amygodin.ca/Ottawa-Wedding-Investment/' }],
  },

  // ---------------- GTA ----------------
  {
    id: 'complete-weddings',
    name: 'Complete Weddings + Events',
    region: 'GTA',
    area: 'Toronto (multi-vendor company)',
    website: 'https://completewedo.com/toronto/photography/photography-packages/',
    packages: [
      { name: 'Signature — 8 hours', hours: 8, price: [2395, 2395] },
      { name: 'Signature Plus — 8 hours + engagement', hours: 8, price: [2695, 2695], engagement: true },
      { name: 'Premium — 8 hours, 2 photographers + engagement or book', hours: 8, price: [3595, 3595], second: true, engagement: true },
    ],
    hst: 'unstated',
    priceYear: '2027–2028',
    notes: ['A company with a team of photographers rather than one named artist', 'Up to 800 edited images (1,000 on Premium)', 'Bundle discounts with their DJ, video and photo booth'],
    sources: [{ label: 'Complete Weddings packages', url: 'https://completewedo.com/toronto/photography/photography-packages/' }],
  },
  {
    id: 'jo-anto',
    name: 'Jo Anto Photography',
    region: 'GTA',
    area: 'Scarborough / Toronto',
    website: 'https://www.joantophotography.com/photography-blog/wedding-photographer-cost-toronto',
    packages: [
      { name: '5-hour photography', hours: 5, price: [1350, 1350] },
      { name: '10-hour photography + couple session', hours: 10, price: [1999, 1999], engagement: true },
    ],
    album: [599, 599],
    hst: 'unstated',
    priceYear: '2027',
    notes: ['Husband-and-wife team; also do video', 'Unlimited edited photos, gallery within 30 days', 'Album from $599'],
    sources: [{ label: 'Jo Anto 2027 pricing', url: 'https://www.joantophotography.com/photography-blog/wedding-photographer-cost-toronto' }],
  },
  {
    id: 'nadtochiy',
    name: 'Nadtochiy',
    region: 'GTA',
    area: 'Toronto',
    website: 'https://nadtochiy.com/investment',
    packages: [
      { name: '6 hours', hours: 6, price: [3999, 3999] },
      { name: '8 hours (incl. aerial)', hours: 8, price: [4499, 4499] },
      { name: '10 hours (incl. aerial)', hours: 10, price: [4999, 4999] },
    ],
    extraHour: 650,
    second: { perHour: 100 },
    hst: 'extra',
    priceYear: 'current',
    notes: ['Couple-run studio; 10% off video when booked with photography', '30% deposit to book'],
    sources: [{ label: 'Nadtochiy investment', url: 'https://nadtochiy.com/investment' }],
  },
]

export const PHOTO_BENCHMARKS = [
  { label: 'Parallax Studios — Ottawa 2026 guide', url: 'https://www.parallaxstudios.ca/blog/how-much-does-wedding-photography-cost-in-ottawa/' },
  { label: 'Jo Anto — Toronto 2027 guide', url: 'https://www.joantophotography.com/photography-blog/wedding-photographer-cost-toronto' },
]

/** used when a photographer offers something but doesn't publish the price */
const EST = {
  extraHour: [400, 650] as Range,
  second: [300, 800] as Range, // Parallax: Ottawa second shooter typically +$300–$800
  engagement: [300, 600] as Range,
  album: [600, 1400] as Range, // albums typically add $600–$1,400
}

export interface PhotoWants {
  hours: number
  second: boolean
  engagement: boolean
  album: boolean
}

export const DEFAULT_WANTS: PhotoWants = { hours: 8, second: false, engagement: true, album: false }

export interface PhotoLine {
  label: string
  low: number
  high: number
  note?: string
  kind: 'item' | 'subtotal' | 'tax' | 'total'
}

const r = (n: number) => Math.round(n)

function priceWith(p: PhotographerInfo, pkg: PhotoPackage, w: PhotoWants) {
  const lines: PhotoLine[] = [{ label: `Package: ${pkg.name}`, low: pkg.price[0], high: pkg.price[1], kind: 'item' }]
  const extraH = Math.max(0, w.hours - pkg.hours)
  if (extraH) {
    const rate: Range = p.extraHour ? [p.extraHour, p.extraHour] : EST.extraHour
    lines.push({
      label: `Extra coverage (${extraH} h)`,
      low: rate[0] * extraH,
      high: rate[1] * extraH,
      note: p.extraHour ? `$${p.extraHour}/hour` : 'Extra hour not priced — estimated at $400–$650/hour',
      kind: 'item',
    })
  }
  if (w.second && !pkg.second) {
    const s = p.second
    let v: Range = EST.second
    let note = 'Not priced — estimated at $300–$800 (typical Ottawa range)'
    if (s?.byHours) {
      const key = Object.keys(s.byHours)
        .map(Number)
        .sort((a, b) => a - b)
        .find((h) => h >= w.hours) ?? Math.max(...Object.keys(s.byHours).map(Number))
      v = [s.byHours[key], s.byHours[key]]
      note = `$${s.byHours[key]} for ${key} hours`
    } else if (s?.perHour) {
      v = [s.perHour * w.hours, s.perHour * w.hours]
      note = `$${s.perHour}/hour × ${w.hours}`
    } else if (s?.flat) {
      v = [s.flat, s.flat]
      note = `$${s.flat} add-on`
    }
    lines.push({ label: 'Second photographer', low: v[0], high: v[1], note, kind: 'item' })
  } else if (w.second) lines.push({ label: 'Second photographer', low: 0, high: 0, note: 'Included in package', kind: 'item' })
  if (w.engagement && !pkg.engagement) {
    const v: Range = p.engagement ? [p.engagement, p.engagement] : EST.engagement
    lines.push({ label: 'Engagement session', low: v[0], high: v[1], note: p.engagement ? undefined : 'Not priced — estimated at $300–$600', kind: 'item' })
  } else if (w.engagement) lines.push({ label: 'Engagement session', low: 0, high: 0, note: 'Included in package', kind: 'item' })
  if (w.album && !pkg.album) {
    const v: Range = p.album ?? EST.album
    lines.push({ label: 'Album', low: v[0], high: v[1], note: p.album ? `From $${p.album[0]}` : 'Not priced — albums typically add $600–$1,400', kind: 'item' })
  }
  return lines
}

export function photoBreakdown(p: PhotographerInfo, w: PhotoWants) {
  // pick whichever package is cheapest once the missing pieces are added
  // only stretch a shorter package with extra hours when the photographer publishes an hourly rate
  // (or nothing they offer is long enough); otherwise use their real longer package
  const long = p.packages.filter((k) => k.hours >= w.hours)
  const candidates = p.extraHour || !long.length ? p.packages : long
  const options = candidates.map((pkg) => {
    const lines = priceWith(p, pkg, w)
    const lo = lines.reduce((s, l) => s + l.low, 0)
    const hi = lines.reduce((s, l) => s + l.high, 0)
    return { pkg, lines, lo, hi }
  })
  const best = options.sort((a, b) => a.lo + a.hi - (b.lo + b.hi))[0]
  const taxed = p.hst !== 'included'
  const hst: Range = taxed ? [best.lo * 0.13, best.hi * 0.13] : [0, 0]
  const low = r(best.lo + hst[0])
  const high = r(best.hi + hst[1])
  return {
    pkg: best.pkg,
    lines: [
      ...best.lines.map((l) => ({ ...l, low: r(l.low), high: r(l.high) })),
      { label: 'Subtotal before tax', low: r(best.lo), high: r(best.hi), kind: 'subtotal' as const },
      {
        label: 'HST (13%)',
        low: r(hst[0]),
        high: r(hst[1]),
        note: p.hst === 'unstated' ? "Their page doesn't say; assumed extra (very small businesses may not charge it)" : p.hst === 'included' ? 'Included' : '"+ HST" on their price list',
        kind: 'tax' as const,
      },
      { label: 'Total', low, high, kind: 'total' as const },
    ],
    low,
    high,
    estimated: best.lines.some((l) => l.note?.startsWith('Not priced') || l.note?.startsWith('Extra hour not priced')),
  }
}
