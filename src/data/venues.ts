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
    pricingNote: 'Bridebook: packages $92–$135 pp by season. WeddingHero gives a wider $50–$200 pp range.',
    confidence: 'directory',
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
    considerations: ['Confirm bar, HST and gratuity on top of menu price'],
    pricingNote: 'EventSource listing: Continental $113 pp, European $120 pp.',
    confidence: 'directory',
    sources: [{ label: 'EventSource (Brampton halls)', url: 'https://www.eventsource.ca/venues/brampton/wedding-venues/banquet-halls' }],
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
    considerations: ['A 2025 venue guide estimates $135–$170 pp, higher than the "from" price'],
    pricingNote: 'Bridebook: from $100 pp. Cinematic RGB guide (2025): ~$135–$170 pp.',
    confidence: 'directory',
    sources: [
      { label: 'Bridebook (Vaughan)', url: 'https://bridebook.com/ca-en/search/wedding-venues/vaughan--ca' },
      { label: 'Cinematic RGB guide', url: 'https://cinematicrgb.com/venue-guide-vaughan/' },
    ],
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
    pricingNote: 'EventSource: from $79 up to $200 pp. Bridebook: $105–$142 pp (used for the estimate).',
    confidence: 'directory',
    sources: [{ label: 'EventSource', url: 'https://www.eventsource.ca/universal-eventspace' }],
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
    pricingNote: 'Listings range from $75 pp; a venue guide puts basic dinner packages at $120–$150 pp and premium at $200–$250 pp.',
    confidence: 'directory',
    sources: [
      { label: 'EventSource', url: 'https://www.eventsource.ca/old-mill-toronto' },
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

export function venueEstimate(v: VenueInfo, guests: number) {
  const billed = Math.max(guests, v.minGuests ?? 0)
  const mult = v.includesTaxService ? 1 : TAX_SERVICE_MULTIPLIER
  const fee = v.siteFee ?? [0, 0]
  return {
    low: Math.round(v.perPerson[0] * billed * mult + fee[0]),
    high: Math.round(v.perPerson[1] * billed * mult + fee[1]),
    billed,
  }
}
