/**
 * Venue catalogue: Ottawa and GTA reception venues.
 *
 * Researched Nov 28, 2026 from venue sites and wedding directories (Bridebook, Eventective, EventSource,
 * WeddingWire, WeddingHero and planning guides). Directory prices are often self-reported or out of date,
 * and sources disagree, so every venue keeps its source links and a confidence level. Treat prices as a
 * first filter only. Photos and the "From their website" section are pulled live from each venue's own
 * site by the local server (see /api/preview in vite.config.ts); nothing is copied into this repo.
 */

export type VenueType = 'Banquet hall' | 'Golf club' | 'Historic / estate' | 'Rustic / barn' | 'Nature centre' | 'Cultural / downtown' | 'Intimate / micro'

export interface VenueInfo {
  id: string
  name: string
  region: 'Ottawa' | 'GTA' | string
  area: string
  website?: string
  types: VenueType[]
  /** per-person price range for a dinner reception, as published */
  perPerson: [number, number]
  /** true when the published per-person price already includes tax and service/gratuity */
  includesTaxService?: boolean
  siteFee?: [number, number]
  minGuests?: number
  maxGuests?: number
  allInclusive: boolean
  summary: string
  included: string[]
  food: string[]
  considerations: string[]
  pricingNote: string
  confidence: 'venue-published' | 'directory' | 'estimate'
  sources: { label: string; url: string }[]
  custom?: boolean
  /** line-item cost details used by the full cost breakdown; anything missing falls back to defaults */
  costs?: VenueCosts
}

/** [low, high] per guest, 'included' in the package price, or 'unknown' (shown as a range to ask about) */
type PerGuest = 'included' | 'unknown' | [number, number]

export interface VenueCosts {
  /** per-person food price for an October (peak-season) date, when it differs from the general range */
  octoberPerPerson?: [number, number]
  bar?: PerGuest
  lateNight?: PerGuest
  /** room / site / ceremony-space fee (flat) */
  roomFee?: [number, number]
  /** mandatory service charge / gratuity rate; default 18% */
  serviceRate?: number
  /** guest count the venue may bill for even if fewer attend */
  billedMinimum?: number
  /** venue-specific notes shown under the breakdown */
  notes?: string[]
}

export const VENUES: VenueInfo[] = [
  // ---------------- Ottawa ----------------
  {
    id: 'sala-san-marco',
    name: 'Sala San Marco',
    region: 'Ottawa',
    area: 'Little Italy, central Ottawa',
    website: 'https://salasanmarco.ca/',
    types: ['Banquet hall'],
    perPerson: [75, 100],
    allInclusive: true,
    summary:
      'Long-running Italian banquet and conference centre in Little Italy with several rooms. Central, so it pairs easily with a downtown Ottawa church (St. Anthony\'s, Notre-Dame Basilica and St. Patrick\'s Basilica are all close).',
    included: ['On-site coordinator', 'China, silverware, glassware', 'Tables, chairs and linens', 'Free outdoor parking'],
    food: ['Seven wedding packages listed', 'Multi-course menus in every package', 'Italian-style banquet dinners'],
    considerations: ['Confirm whether bar, HST and gratuity are on top of the package price', 'Ask which room suits 60–80 guests so it doesn\'t feel empty'],
    pricingNote: 'Directories list packages from $75 pp (Bridebook), $85 pp (Eventective, $4,250 for 50 guests) and an all-inclusive 50-guest package at $100 pp (WeddingWire).',
    confidence: 'directory',
    sources: [
      { label: 'Bridebook', url: 'https://bridebook.com/ca-en/wedding-venues/sala-san-marco-event-conference-centre-ottawa-ottawa-ca4Y79NevX' },
      { label: 'Eventective', url: 'https://www.eventective.com/ottawa-on/sala-san-marco-668532.html' },
      { label: 'WeddingWire', url: 'https://www.weddingwire.ca/wedding-banquet-halls/sala-san-marco-event-&-conference-centre--e16331' },
    ],
  },
  {
    id: 'irish-hills',
    name: 'Irish Hills Golf & Country Club',
    region: 'Ottawa',
    area: 'Ottawa area (rural)',
    website: 'https://irishhillsgolf.com/',
    types: ['Golf club'],
    perPerson: [60, 70],
    siteFee: [0, 0],
    allInclusive: false,
    summary: 'Golf and country club with its own events program. Among the lowest published per-person prices in the Ottawa area, with a premium tier for a fancier dinner.',
    included: ['Packages cover food and beverage service'],
    food: ['Standard package ~$60–$70 pp', 'Premium package ~$150–$250+ pp', 'Average buffet catering ~$75 pp'],
    considerations: [
      'The club lists a separate peak-season site fee for receptions — ask for the amount (not included in the estimate here)',
      'Rural location: plan guest transport and how far it is from your church',
      'Golf-course photos look best in early October before leaves drop',
    ],
    pricingNote: 'From the club\'s own wedding page: package $60–$70 pp, premium $150–$250+ pp, buffet average $75 pp, plus a peak-season site fee.',
    confidence: 'venue-published',
    sources: [{ label: 'Irish Hills weddings', url: 'https://irishhillsgolf.com/wedding-events/thank-you-2/' }],
  },
  {
    id: 'orchard-view',
    name: 'Orchard View',
    region: 'Ottawa',
    area: 'Greely, ~25 min south of downtown Ottawa',
    website: 'https://www.orchardview.ca/',
    types: ['Rustic / barn', 'Historic / estate'],
    perPerson: [119, 169],
    minGuests: 30,
    maxGuests: 400,
    allInclusive: true,
    summary: 'Popular countryside wedding and event centre with orchard and garden grounds. Strong fall photos. All-inclusive pricing keeps planning simple.',
    included: ['All-inclusive packages (food, service, setup)'],
    food: ['In-house catering ($129–$179 per head on Bridebook)'],
    considerations: [
      'Sources disagree: Eventective lists all-inclusive $119–$169 pp (50–400 guests, $180 pp for 30–50), while Bridebook lists catering $129–$179 pp plus venue hire of $2,500–$5,500. Ask which applies in 2027.',
      'About 30–40 min from downtown Ottawa churches',
    ],
    pricingNote: 'All-inclusive $119–$169 pp for 50+ guests (Eventective). Possible separate venue hire of $2,500–$5,500 (Bridebook).',
    confidence: 'directory',
    sources: [
      { label: 'Eventective', url: 'https://www.eventective.com/greely-on/orchard-view-wedding-event-centre-210778.html' },
      { label: 'Bridebook', url: 'https://bridebook.com/ca-en/wedding-venues/orchard-view-greely-ontario-ca0Y10p0gn' },
    ],
  },
  {
    id: 'ashlar',
    name: 'Ashlar',
    region: 'Ottawa',
    area: 'Ottawa',
    website: 'https://ashlarottawa.ca/weddings/all-inclusive',
    types: ['Intimate / micro'],
    perPerson: [139, 179],
    minGuests: 30,
    maxGuests: 55,
    allInclusive: true,
    summary: 'All-inclusive micro-wedding packages for 20–55 guests. Only works if your guest list drops to about 55 or fewer.',
    included: ['All-inclusive packages'],
    food: ['$139 pp — three-course dinner (min 50 guests)', '$159 pp — Premium (min 40)', '$179 pp — five-course Signature (min 30)'],
    considerations: ['Capacity tops out around 55 guests, below your 60–80 range'],
    pricingNote: 'Published on the venue\'s all-inclusive page: $139 / $159 / $179 per guest by tier.',
    confidence: 'venue-published',
    sources: [{ label: 'Ashlar all-inclusive', url: 'https://ashlarottawa.ca/weddings/all-inclusive' }],
  },
  {
    id: 'temples',
    name: 'Temple\'s Sugar Bush',
    region: 'Ottawa',
    area: 'Lanark County, ~45–60 min west of Ottawa',
    website: 'https://templescountryweddings.ca/',
    types: ['Rustic / barn'],
    perPerson: [177, 187],
    minGuests: 50,
    allInclusive: true,
    summary: 'Country wedding venue in a working sugar bush with a rustic hall. Very "fall wedding", but well over your per-guest budget and a drive from Ottawa churches.',
    included: ['Wedding packages per person'],
    food: ['Packages priced per person by day of week'],
    considerations: ['Minimums of 50–100 adults depending on the day', 'Far from city churches; plan a shuttle'],
    pricingNote: 'Venue\'s own page for May–October 2026: $177–$187 per person depending on the day, minimums 50–100 adults.',
    confidence: 'venue-published',
    sources: [{ label: 'Temple\'s prices & packages', url: 'https://templescountryweddings.ca/wedding-packages/' }],
  },
  {
    id: 'nac',
    name: 'National Arts Centre',
    region: 'Ottawa',
    area: 'Downtown Ottawa (1 Elgin St.)',
    website: 'https://nac-cna.ca/en/',
    types: ['Cultural / downtown'],
    perPerson: [169, 169],
    allInclusive: false,
    summary: 'Landmark downtown venue overlooking the canal, walking distance from Notre-Dame Cathedral Basilica. A stretch for your budget, and room rental is extra.',
    included: ['Catering by the NAC'],
    food: ['Wedding menus at $169 per guest ($219.55 with tax and gratuity)'],
    considerations: ['Room rental is extra and not included in the estimate', 'Price shown is from the 2025–2026 brochure; 2027 will likely be higher'],
    pricingNote: 'NAC 2025–2026 wedding brochure: $169 pp before tax/gratuity ($219.55 including), excluding room rental.',
    confidence: 'venue-published',
    sources: [{ label: 'NAC weddings 2025–26 (PDF)', url: 'https://naccna-assets.s3.amazonaws.com/weddings-en-2025-2026.pdf' }],
  },

  // ---------------- GTA ----------------
  {
    id: 'paradise',
    name: 'Paradise Banquet Hall',
    region: 'GTA',
    area: 'Vaughan (York Region — Archdiocese of Toronto)',
    types: ['Banquet hall'],
    perPerson: [92, 135],
    allInclusive: true,
    summary: 'Large Vaughan banquet hall with seasonal package tiers. One of the lower published price ranges among GTA banquet halls.',
    included: ['Seasonal wedding packages'],
    food: ['Package tiers vary by season'],
    considerations: ['Big halls can feel empty for 70 guests — ask about their smallest room', 'Official website not confirmed; search for it or use the directory link'],
    pricingNote: 'Bridebook: packages $92–$135 pp by season; its $102 winter package includes a three-course dinner, open bar and late-night bites. WeddingHero gives a wider $50–$200 pp range.',
    confidence: 'directory',
    costs: {
      octoberPerPerson: [110, 135],
      bar: 'included',
      lateNight: 'included',
      notes: [
        'October is peak season, so the breakdown uses the upper part of their $92–$135 range rather than the winter price.',
        'Bar and late-night are included in their listed package; confirm the October package includes them too.',
      ],
    },
    sources: [
      { label: 'Bridebook', url: 'https://bridebook.com/ca-en/wedding-venues/paradise-banquet-hall-vaughan-regional-municipality-of-york-ca0Y1yOJjY' },
      { label: 'WeddingHero', url: 'https://weddinghero.ca/wedding-venue/vaughan/paradise-banquet-hall' },
    ],
  },
  {
    id: 'millennium-gardens',
    name: 'Millennium Gardens Banquet Centre',
    region: 'GTA',
    area: 'Brampton (Peel — Archdiocese of Toronto)',
    website: 'https://millenniumgardens.ca/',
    types: ['Banquet hall'],
    perPerson: [113, 120],
    allInclusive: true,
    summary: 'Brampton banquet centre with clearly listed menu packages.',
    included: ['Menu packages'],
    food: ['Continental menu — $113 pp', 'European menu — $120 pp'],
    considerations: [
      'Confirm bar, HST and gratuity on top of menu price',
      'WeddingWire lists capacity from 80 guests; ask whether they bill a minimum of 80',
      'One review warns to check exactly what the bar package covers before upgrading',
    ],
    pricingNote: 'EventSource listing: Continental $113 pp, European $120 pp. WeddingWire lists open bar among their bar services and reviewers mention it as part of the price.',
    confidence: 'directory',
    sources: [
      { label: 'EventSource (Brampton halls)', url: 'https://www.eventsource.ca/venues/brampton/wedding-venues/banquet-halls' },
      { label: 'WeddingWire', url: 'https://www.weddingwire.ca/wedding-banquet-halls/millennium-gardens--e12166' },
    ],
    costs: {
      bar: 'included',
      notes: ['Open bar appears to be part of the menu price (from reviews, not a published package). If they bill a minimum of 80 guests, add about $1,400.'],
    },
  },
  {
    id: 'hazelton-manor',
    name: 'Hazelton Manor',
    region: 'GTA',
    area: 'Vaughan (York Region — Archdiocese of Toronto)',
    website: 'https://www.hazeltonmanor.com/',
    types: ['Banquet hall', 'Historic / estate'],
    perPerson: [100, 170],
    allInclusive: true,
    summary: 'Elegant Vaughan event venue with manor-style rooms and grounds.',
    included: ['Wedding packages'],
    food: ['Packages from ~$100 pp'],
    considerations: [
      'A 2025 venue guide estimates $135–$170 pp, higher than the "from" price',
      'One Bridebook listing shows a 200-guest minimum — ask first; if true, it rules this venue out for 70 guests',
    ],
    pricingNote: 'Bridebook: from $100 pp (another listing: $70–$145 pp). Cinematic RGB guide (2025): ~$135–$170 pp. WeddingWire: bar service from ~$20 pp.',
    confidence: 'directory',
    sources: [
      { label: 'Bridebook (Vaughan)', url: 'https://bridebook.com/ca-en/search/wedding-venues/vaughan--ca' },
      { label: 'Bridebook listing', url: 'https://app.bridebook.com/ca-en/wedding-venues/hazelton-manor-vaughan-regional-municipality-of-york-caqgnprww8' },
      { label: 'WeddingWire', url: 'https://www.weddingwire.ca/mansion-weddings/hazelton-manor--e12627' },
      { label: 'Cinematic RGB guide', url: 'https://cinematicrgb.com/venue-guide-vaughan/' },
    ],
    costs: {
      bar: [0, 20],
      notes: ['Bar may or may not be in the package; WeddingWire puts bar service from ~$20 pp, so the breakdown allows $0–$20.', 'Linens, Chiavari chairs and day-of coordination are listed as included.'],
    },
  },
  {
    id: 'universal-eventspace',
    name: 'Universal EventSpace',
    region: 'GTA',
    area: 'Vaughan (York Region — Archdiocese of Toronto)',
    types: ['Banquet hall'],
    perPerson: [105, 142],
    allInclusive: true,
    summary: 'Modern Vaughan event venue. Pricing depends mostly on food and drink choices.',
    included: ['Food & beverage packages'],
    food: ['Starts around $79 pp for lighter menus, up to ~$200 pp'],
    considerations: ['Official website not confirmed from here; use the directory link or search'],
    pricingNote: 'EventSource: from $79 up to $200 pp. Bridebook: $105–$142 pp (used for the estimate). WeddingWire: cash bar or open standard bar.',
    confidence: 'directory',
    sources: [
      { label: 'EventSource', url: 'https://www.eventsource.ca/universal-eventspace' },
      { label: 'Bridebook', url: 'https://bridebook.com/ca-en/wedding-venues/universal-eventspace-vaughan-regional-municipality-of-york-capYlMrEW8' },
      { label: 'WeddingWire', url: 'https://www.weddingwire.ca/wedding-banquet-halls/universal-eventspace--e10241' },
    ],
    costs: {
      bar: [0, 25],
      notes: ['They offer a cash bar or an open standard bar; no open-bar price is published, so the breakdown allows $0–$25 pp.', 'Linens, lighting, sound and bridal suite listed as included.'],
    },
  },
  {
    id: 'old-mill',
    name: 'Old Mill Toronto',
    region: 'GTA',
    area: 'Etobicoke, Toronto (Archdiocese of Toronto)',
    website: 'https://www.oldmilltoronto.com/',
    types: ['Historic / estate'],
    perPerson: [120, 150],
    allInclusive: true,
    summary: 'Historic Tudor-style inn on the Humber River with gardens and several ballrooms. Beautiful in October, and has an on-site hotel for out-of-town guests.',
    included: ['Wedding packages', 'On-site hotel rooms'],
    food: ['Cocktail receptions from ~$50 pp', 'Brunch from ~$51 pp', 'Full dinner packages ~$120–$150 pp (premium $200–$250)'],
    considerations: ['"From $75 pp" listings appear to be lighter formats (cocktail/brunch), not a full dinner with bar', 'A Saturday-afternoon brunch or cocktail reception after a morning Mass could fit your budget'],
    pricingNote: 'Listings range from $75 pp; a venue guide puts basic dinner packages at $120–$150 pp and premium at $200–$250 pp. WeddingWire: bar service from $55 pp. Their recent menus add 18% gratuity plus tax.',
    confidence: 'directory',
    costs: {
      bar: [55, 60],
      notes: [
        'Bar is priced separately (from ~$55 pp), which is what pushes a full dinner over budget.',
        'A brunch or cocktail reception (from ~$50 pp) after a morning Mass is the realistic way to fit Old Mill into your budget.',
      ],
    },
    sources: [
      { label: 'EventSource', url: 'https://www.eventsource.ca/old-mill-toronto' },
      { label: 'WeddingWire', url: 'https://www.weddingwire.ca/hotel-weddings/old-mill-toronto--e6363' },
      { label: 'Open Tidings guide', url: 'https://opentidings.com/blogs/weddings/how-much-is-a-wedding-at-old-mill-toronto' },
    ],
  },
  {
    id: 'kortright',
    name: 'Kortright Centre for Conservation',
    region: 'GTA',
    area: 'Vaughan / Woodbridge (Archdiocese of Toronto)',
    website: 'https://kortright.org/',
    types: ['Nature centre'],
    perPerson: [199, 199],
    minGuests: 100,
    allInclusive: true,
    summary: 'Forest and trail setting run by the conservation authority. Lovely fall colours, but the 100-guest minimum is above your list.',
    included: ['Cocktail hour', 'Three-course meal', 'Open bar'],
    food: ['Cocktail hour + three-course dinner + open bar — $199 pp'],
    costs: { bar: 'included' },
    considerations: ['100-guest minimum: you would pay for 100 even with 70 guests'],
    pricingNote: 'Multiple sources: $199 pp including cocktail hour, three-course meal and open bar, 100-guest minimum.',
    confidence: 'directory',
    sources: [{ label: 'Bushel & Bloom 2023 comparison', url: 'https://bushelandbloom.com/blogs/wedding-blog/2023-toronto-wedding-venue-price-comparison' }],
  },
  {
    id: 'sunnybrook',
    name: 'Estates of Sunnybrook',
    region: 'GTA',
    area: 'North York, Toronto (Archdiocese of Toronto)',
    website: 'https://estatesofsunnybrook.com/',
    types: ['Historic / estate'],
    perPerson: [175, 225],
    includesTaxService: true,
    allInclusive: true,
    summary: 'Historic estate in Sunnybrook Park run by Oliver & Bonacini. Gorgeous, but over budget.',
    included: ['All-inclusive packages (includes tax and admin fee)'],
    food: ['O&B all-inclusive menus'],
    considerations: ['Minimum spend applies', 'Venue listing elsewhere shows $200–$250 pp'],
    costs: { bar: 'included' },
    pricingNote: 'Oliver & Bonacini all-inclusive: $175–$225 pp including tax and admin fee, minimum spend required.',
    confidence: 'venue-published',
    sources: [
      { label: 'O&B all-inclusive packages', url: 'https://www.oliverbonacini.com/news/all-inclusive-wedding-packages/' },
      { label: 'EventSource', url: 'https://www.eventsource.ca/estates-of-sunnybrook' },
    ],
  },
  {
    id: 'chateau-le-parc',
    name: 'Chateau Le Parc',
    region: 'GTA',
    area: 'Vaughan (York Region — Archdiocese of Toronto)',
    website: 'https://www.chateauleparc.ca/',
    types: ['Banquet hall'],
    perPerson: [173, 250],
    allInclusive: true,
    summary: 'Upscale Vaughan banquet venue. Included for comparison; well over your budget.',
    included: ['Wedding packages'],
    food: ['Packages ~$173–$250 pp'],
    considerations: ['Large ballroom scale for a 70-guest wedding'],
    pricingNote: 'EventSource Vaughan listing: ~$173–$250 pp.',
    confidence: 'directory',
    sources: [{ label: 'EventSource (Vaughan)', url: 'https://www.eventsource.ca/venues/vaughan/wedding-venues' }],
  },
]

/** service charge (~18%) then 13% Ontario HST on top */
export const TAX_SERVICE_MULTIPLIER = 1.18 * 1.13

/* ------------------------------------------------------------------ */
/* Full cost breakdown                                                 */
/* ------------------------------------------------------------------ */

export const SERVICE_RATE = 0.18
export const HST_RATE = 0.13
/** published prices are 2026; allow 0–5% for 2027 contracts */
export const PRICE_INCREASE_2027: [number, number] = [0, 0.05]
const UNKNOWN_BAR: [number, number] = [0, 35]
const UNKNOWN_LATE_NIGHT: [number, number] = [0, 12]

/**
 * Small venue charges that rarely appear in a "per person" price. Applied to every venue unless noted.
 * Music licence: SOCAN Tariff 8 + Re:Sound Tariff 5 are per event, scaled by room capacity and whether there is
 * dancing; the 2026–28 rates are still before the Copyright Board, so this is an approximate range.
 */
export const STANDARD_EXTRAS: { label: string; low: number; high: number; perGuest?: boolean; note: string }[] = [
  { label: 'Vendor meals', low: 120, high: 280, note: 'Photographer, DJ, coordinator (3–4 meals at $40–$70)' },
  { label: 'Music licence (SOCAN + Re:Sound)', low: 60, high: 150, note: 'Venues pass this through when there is a DJ and dancing' },
  { label: 'Cake-cutting / plating fee', low: 0, high: 3, perGuest: true, note: 'Only if you bring an outside cake; some halls waive it' },
  { label: 'Coat check (October)', low: 0, high: 150, note: 'Often free at banquet halls; some charge a flat staff fee' },
]

export interface CostLine {
  label: string
  low: number
  high: number
  note?: string
  kind: 'item' | 'subtotal' | 'tax' | 'total'
}

function perGuestLine(label: string, x: PerGuest | undefined, fallback: [number, number], billed: number, askNote: string): CostLine {
  if (x === 'included') return { label, low: 0, high: 0, note: 'Included in package', kind: 'item' }
  const [lo, hi] = x && x !== 'unknown' ? x : fallback
  const note = x && x !== 'unknown' ? `$${lo}${hi !== lo ? `–$${hi}` : ''} pp × ${billed}` : askNote
  return { label, low: lo * billed, high: hi * billed, note, kind: 'item' }
}

export function costBreakdown(v: VenueInfo, guests: number) {
  const c = v.costs ?? {}
  const billed = Math.max(guests, v.minGuests ?? 0, c.billedMinimum ?? 0)
  const pp = c.octoberPerPerson ?? v.perPerson
  const lines: CostLine[] = []

  const food: CostLine = {
    label: v.allInclusive ? 'Package (dinner + what it includes)' : 'Food',
    low: pp[0] * billed,
    high: pp[1] * billed,
    note: `$${pp[0]}${pp[1] !== pp[0] ? `–$${pp[1]}` : ''} pp × ${billed}${billed > guests ? ` (billed minimum; you have ${guests})` : ''}${c.octoberPerPerson ? ' · October/peak rate' : ''}`,
    kind: 'item',
  }
  const bar = perGuestLine('Bar', c.bar ?? (v.allInclusive ? 'included' : 'unknown'), UNKNOWN_BAR, billed, 'Not confirmed — ask if an open bar is in the package ($0–$35 pp)')
  const late = perGuestLine('Late-night snack', c.lateNight ?? 'unknown', UNKNOWN_LATE_NIGHT, billed, 'Not confirmed — often included, otherwise $8–$12 pp')
  const fb = [food, bar, late]
  const fbLow = fb.reduce((s, l) => s + l.low, 0)
  const fbHigh = fb.reduce((s, l) => s + l.high, 0)
  const room = c.roomFee ?? v.siteFee ?? [0, 0]
  const increase: CostLine = {
    label: '2027 price increase allowance',
    low: fbLow * PRICE_INCREASE_2027[0],
    high: fbHigh * PRICE_INCREASE_2027[1],
    note: 'Prices published for 2026; venues usually raise 0–5% a year',
    kind: 'item',
  }
  lines.push(...fb)
  lines.push({ label: 'Room / site fee', low: room[0], high: room[1], note: room[1] ? undefined : 'None published — confirm there is no room rental or minimum spend', kind: 'item' })
  lines.push(increase)

  const rate = c.serviceRate ?? SERVICE_RATE
  if (v.includesTaxService) {
    lines.push({ label: 'Service charge + HST', low: 0, high: 0, note: 'Included in the per-person price', kind: 'item' })
  } else {
    lines.push({
      label: `Service charge (${Math.round(rate * 100)}%)`,
      low: (fbLow + increase.low) * rate,
      high: (fbHigh + increase.high) * rate,
      note: 'On food & drink; mandatory at most GTA venues',
      kind: 'item',
    })
  }
  for (const x of STANDARD_EXTRAS)
    lines.push({ label: x.label, low: x.perGuest ? x.low * billed : x.low, high: x.perGuest ? x.high * billed : x.high, note: x.note, kind: 'item' })

  const sub = (k: 'low' | 'high') => lines.reduce((s, l) => s + l[k], 0)
  const subLow = sub('low')
  const subHigh = sub('high')
  // HST applies to everything, including the mandatory service charge; if prices already include it, only the extras are taxed
  const extrasOnly = (k: 'low' | 'high') => lines.slice(-STANDARD_EXTRAS.length).reduce((s, l) => s + l[k], 0)
  const hstBase = v.includesTaxService ? [extrasOnly('low'), extrasOnly('high')] : [subLow, subHigh]
  const hst: CostLine = { label: 'HST (13%)', low: hstBase[0] * HST_RATE, high: hstBase[1] * HST_RATE, kind: 'tax' }
  const low = Math.round(subLow + hst.low)
  const high = Math.round(subHigh + hst.high)
  return {
    billed,
    lines: [
      ...lines.map((l) => ({ ...l, low: Math.round(l.low), high: Math.round(l.high) })),
      { label: 'Subtotal before tax', low: Math.round(subLow), high: Math.round(subHigh), kind: 'subtotal' as const },
      { ...hst, low: Math.round(hst.low), high: Math.round(hst.high) },
      { label: 'Total', low, high, kind: 'total' as const },
    ],
    low,
    high,
    perGuest: [low / guests, high / guests] as [number, number],
    notes: c.notes ?? [],
  }
}

/** all-in estimate used on cards and for the budget verdict; same numbers as the full breakdown */
export function venueEstimate(v: VenueInfo, guests: number) {
  const b = costBreakdown(v, guests)
  return { low: b.low, high: b.high, billed: b.billed }
}
