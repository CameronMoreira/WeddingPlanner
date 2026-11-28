/**
 * Wedding planning knowledge base.
 *
 * Compiled from published planning guides and cost studies (Nov 2026):
 *  - The Knot 2026 Real Weddings Study (weddings held in 2025): venue+rentals 29%, catering/cake/drinks 24%,
 *    photo+video 10%, florals/decor 9%, music 6%, attire 6%. US average ~$34,200, catering ~$80/guest.
 *  - Zola 2026 cost guide: venue ~$8.6k, catering ~$6.9k, photography ~$4.4k, total ~$36k.
 *  - Joy / Bridebook Canada timelines: venue 12–18 months for peak dates (May–Oct), photographer 10–12,
 *    caterer 9–10, save-the-dates 8–12 months.
 *  - David's Bridal / WeddingWire: order gown 8–12 months out (made-to-order takes 4–6 months to produce),
 *    alterations start 2–3 months out over 2–3 fittings.
 *  - Ontario.ca and municipal clerks: marriage licence valid 3 months (90 days), ~$140–$180 depending on city;
 *    church banns are an alternative for religious ceremonies.
 *  - Archdiocese of Toronto parish guidance: meet the priest at least 1 year ahead, marriage-prep course
 *    required, baptismal certificate issued within 6 months of the wedding.
 *
 * Every number here is a starting point. The app lets you override budget splits per category.
 */

export type CategoryId =
  | 'venue'
  | 'ceremony'
  | 'officiant'
  | 'catering'
  | 'cake'
  | 'photo'
  | 'video'
  | 'planner'
  | 'florist'
  | 'rentals'
  | 'music'
  | 'dress'
  | 'suits'
  | 'beauty'
  | 'stationery'
  | 'rings'
  | 'transport'
  | 'hotel'
  | 'favors'
  | 'contingency'

export interface Category {
  id: CategoryId
  name: string
  icon: string
  /** ideal booking window, months before the wedding [earliest, latest-safe] */
  bookMonths: [number, number]
  /** default share of total budget, % */
  budgetPct: number
  /** is this something you email vendors about? */
  vendor: boolean
  why: string
  questions: string[]
  tips: string[]
  searchTerm: string
}

export const CATEGORIES: Category[] = [
  {
    id: 'venue',
    name: 'Reception venue',
    icon: '🏛️',
    bookMonths: [18, 12],
    budgetPct: 24,
    vendor: true,
    searchTerm: 'wedding venues',
    why: 'The venue sets your date, guest capacity, and often your caterer. Everything else is booked around it. October is the single most popular wedding month, so Saturday dates go first.',
    questions: [
      'Are you available on {{dateQ}}? What other October 2027 dates are open (including Fridays and Sundays)?',
      'What is the site fee and food & beverage minimum for that date? How does a Friday or Sunday compare?',
      'Maximum seated capacity with a dance floor? Ours is about {{guests}} guests.',
      'Do you require your in-house caterer, or can we bring our own? Any outside-vendor fees?',
      'What is included (tables, chairs, linens, glassware, staff, setup/teardown)?',
      'What is the rain / cold-weather backup plan for any outdoor space?',
      'Deposit amount, payment schedule, and cancellation/postponement policy?',
      'Required liability insurance? End time and noise restrictions?',
    ],
    tips: [
      'Ask each venue to quote the same wedding on 3 dates (a Saturday, a Friday, a Sunday). Fridays/Sundays are often 20–30% cheaper in peak season.',
      'All-inclusive venues (catering + bar + rentals) save a lot of coordination when time is short.',
      'Visit at the time of day your reception would happen; October sunsets are early (around 6–7 pm).',
    ],
  },
  {
    id: 'ceremony',
    name: 'Ceremony site / church',
    icon: '⛪',
    bookMonths: [12, 10],
    budgetPct: 2,
    vendor: true,
    searchTerm: 'church wedding ceremony',
    why: 'Churches book their own calendars and have their own requirements (marriage prep, paperwork). A Catholic parish typically asks to meet at least a year ahead, so this is urgent if you are marrying in a church.',
    questions: [
      'Is the church available on {{dateQ}}? What ceremony times are possible?',
      'Do you celebrate weddings for non-parishioners, and will you accept a marriage preparation course completed in another diocese?',
      'What are the requirements for marriage in your parish (marriage preparation course, paperwork, registration)?',
      'Is there a fee or suggested donation? Are musicians/organist and a coordinator included?',
      'Rules on photography, flowers, decorations, and aisle runners?',
      'Can we bring a visiting priest/officiant?',
    ],
    tips: [
      'Getting married outside your home diocese is allowed: your home (Ottawa) parish prepares the prenuptial file and it is forwarded chancery-to-chancery. Each receiving pastor decides whether to accept marriage prep done elsewhere, so ask.',
      'GTA dioceses: Toronto, Peel, York and Durham are in the Archdiocese of Toronto; Halton (Oakville, Burlington, Milton) and Hamilton are in the Diocese of Hamilton. Some churches (e.g. Hamilton’s cathedral) only marry couples who live in their diocese.',
      'Catholic weddings: you will need recent baptismal certificates (issued within ~6 months of the wedding), a marriage-prep course (Pre-Cana), and a pre-nuptial interview. Start now.',
      'Leave 60–90 minutes of travel + photo time between a church ceremony and the reception start.',
    ],
  },
  {
    id: 'officiant',
    name: 'Officiant & marriage licence',
    icon: '📜',
    bookMonths: [10, 6],
    budgetPct: 1.5,
    vendor: true,
    searchTerm: 'wedding officiant',
    why: 'You need a legally authorized officiant (a priest counts) and a marriage licence. In Ontario the licence is valid for 3 months, so apply 1–3 months before.',
    questions: [
      'Are you available on {{dateQ}}? Are you licensed to perform marriages in our province/state?',
      'What is your fee, and does it include a rehearsal?',
      'Can we personalize the ceremony / write our own vows?',
    ],
    tips: [
      'Ontario: licence ~$140–$180 depending on city, valid 90 days, no waiting period. A church can publish banns instead of a licence.',
      'Order your official marriage certificate after the wedding — you will need it for name changes.',
    ],
  },
  {
    id: 'catering',
    name: 'Catering & bar',
    icon: '🍽️',
    bookMonths: [12, 9],
    budgetPct: 22,
    vendor: true,
    searchTerm: 'wedding caterer',
    why: 'The second-biggest cost, usually priced per guest. Skip this if your venue has mandatory in-house catering.',
    questions: [
      'Are you available on {{dateQ}} at our venue? Have you worked there before?',
      'Per-person pricing for plated vs. buffet vs. family style for about {{guests}} guests?',
      'What do your packages include (staff, rentals, cake cutting, service charge, taxes)?',
      'Bar options: open bar, consumption, or dry hire? Do you carry liquor liability insurance?',
      'How do you handle dietary restrictions and allergies? When is the tasting?',
      'Deposit and payment schedule? When is the final guest count due?',
    ],
    tips: [
      'Always ask for a total "all-in" number: service charges (often 15–20%) plus tax can add 30%+ to the per-person price.',
      'A late-night snack is cheap and guests love it.',
    ],
  },
  {
    id: 'cake',
    name: 'Cake & desserts',
    icon: '🎂',
    bookMonths: [8, 4],
    budgetPct: 2,
    vendor: true,
    searchTerm: 'wedding cake bakery',
    why: 'Popular bakers book out in fall. A small display cake plus sheet cake in the kitchen saves money.',
    questions: [
      'Are you available on {{dateQ}}? Do you deliver and set up at our venue?',
      'Pricing per slice for about {{guests}} guests? Minimum order?',
      'When can we do a tasting?',
    ],
    tips: ['Check whether your venue/caterer charges a cake-cutting fee for outside cakes.'],
  },
  {
    id: 'photo',
    name: 'Photographer',
    icon: '📷',
    bookMonths: [12, 9],
    budgetPct: 7,
    vendor: true,
    searchTerm: 'wedding photographer',
    why: 'Photographers can only shoot one wedding a day, and the good ones fill October Saturdays a year out. This is the vendor most couples say they wish they had spent more on.',
    questions: [
      'Are you available on {{dateQ}}?',
      'What packages do you offer (hours of coverage, second shooter, engagement session, albums)?',
      'Can we see 2–3 full wedding galleries, not just highlights? Any in fall or at our venue?',
      'How many edited photos and how long until we receive them?',
      'Deposit, payment schedule, and what happens if you are sick on the day?',
    ],
    tips: [
      'Ask to see full galleries — anyone can curate 20 great shots.',
      'Plan photos around golden hour; in October it is roughly 5:30–6:30 pm in Ontario.',
    ],
  },
  {
    id: 'video',
    name: 'Videographer',
    icon: '🎥',
    bookMonths: [12, 8],
    budgetPct: 3,
    vendor: true,
    searchTerm: 'wedding videographer',
    why: 'Optional, but often the #1 regret of couples who skipped it. Many photographers have a video partner or bundle.',
    questions: [
      'Are you available on {{dateQ}}?',
      'Packages: highlight film length, full ceremony/speeches edit, raw footage?',
      'Turnaround time? Do you work alongside photographers you recommend?',
    ],
    tips: ['Ask your photographer for a videographer they work well with — bundles are often cheaper.'],
  },
  {
    id: 'planner',
    name: 'Planner / day-of coordinator',
    icon: '🗂️',
    bookMonths: [14, 6],
    budgetPct: 3,
    vendor: true,
    searchTerm: 'wedding planner',
    why: 'With under a year and little experience, a partial planner or a "month-of" coordinator is the highest-leverage hire. They know local vendors, get discounts, and run the day so you and your family do not have to.',
    questions: [
      'Are you available for our wedding on {{dateQ}}?',
      'What do your full / partial / month-of packages include?',
      'Do you have preferred vendors and do you get them at a discount?',
      'How many weddings do you take on per weekend?',
    ],
    tips: ['Even if you plan everything yourselves, book a day-of coordinator. Venue coordinators work for the venue, not for you.'],
  },
  {
    id: 'florist',
    name: 'Florist',
    icon: '💐',
    bookMonths: [10, 6],
    budgetPct: 6,
    vendor: true,
    searchTerm: 'wedding florist',
    why: 'Bouquets, boutonnieres, ceremony and table arrangements. Fall flowers (dahlias, chrysanthemums, foliage) are in season in October, which helps cost.',
    questions: [
      'Are you available on {{dateQ}}? Do you deliver, set up, and tear down?',
      'What is your typical minimum for weddings? What would ~{{budget}} get us?',
      'Which flowers are in season in October locally?',
      'Can ceremony arrangements be moved to the reception?',
    ],
    tips: ['Re-use ceremony arrangements at the reception. Greenery and candles stretch a flower budget.'],
  },
  {
    id: 'rentals',
    name: 'Rentals & decor',
    icon: '🪑',
    bookMonths: [8, 5],
    budgetPct: 4,
    vendor: true,
    searchTerm: 'wedding rentals decor',
    why: 'Tables, chairs, linens, lighting, tents and heaters (important for October evenings outdoors). Often included at full-service venues.',
    questions: [
      'Are you available on {{dateQ}}? Delivery and pickup times and fees?',
      'Do you offer patio heaters / tent sidewalls for cool weather?',
      'Damage waiver and deposit?',
    ],
    tips: ['If outdoors in October, budget for heaters and a tent — evenings can drop below 10 °C.'],
  },
  {
    id: 'music',
    name: 'DJ / band / musicians',
    icon: '🎶',
    bookMonths: [12, 8],
    budgetPct: 6,
    vendor: true,
    searchTerm: 'wedding DJ',
    why: 'Good DJs and bands book a year out for October Saturdays. Ceremony musicians (or a church organist) are booked separately.',
    questions: [
      'Are you available on {{dateQ}}?',
      'What is included (hours, sound system, lighting, MC services, ceremony audio/mics)?',
      'Can we provide a must-play and do-not-play list?',
      'Overtime rate and setup requirements?',
    ],
    tips: ['Make sure someone mics the ceremony and speeches — it is the most common audio complaint.'],
  },
  {
    id: 'dress',
    name: 'Wedding dress & alterations',
    icon: '👗',
    bookMonths: [10, 8],
    budgetPct: 4,
    vendor: true,
    searchTerm: 'bridal shop',
    why: 'Made-to-order gowns take 4–6 months to produce, then 2–3 months of fittings. For October 2027, order by about February 2027.',
    questions: [
      'Can we book a bridal appointment? Our wedding is {{date}}.',
      'What are your production lead times? Do you offer rush orders, and what does that cost?',
      'Do you do alterations in-house? What do they typically cost?',
      'Do you have sample sales or off-the-rack options?',
    ],
    tips: [
      'Book 2–3 appointments within a couple of weeks so you can compare and decide fast.',
      'Budget 10–20% of the dress cost for alterations, and book your seamstress early — they fill up in fall.',
    ],
  },
  {
    id: 'suits',
    name: 'Suits / tuxedos',
    icon: '🤵',
    bookMonths: [6, 3],
    budgetPct: 1.5,
    vendor: true,
    searchTerm: 'suit tuxedo rental',
    why: 'Custom suits need 6–8 weeks plus fittings; rentals need everyone measured ~3 months out.',
    questions: [
      'Our wedding is {{date}}. What is your lead time for custom or rental suits?',
      'Group discounts for a wedding party? Is the groom\'s suit free with a group rental?',
    ],
    tips: ['Wedding-party rentals often make the groom\'s suit free.'],
  },
  {
    id: 'beauty',
    name: 'Hair & makeup',
    icon: '💄',
    bookMonths: [9, 6],
    budgetPct: 2,
    vendor: true,
    searchTerm: 'bridal hair and makeup',
    why: 'Artists with on-location teams book 6–12 months ahead for peak Saturdays.',
    questions: [
      'Are you available on {{dateQ}} for on-location services?',
      'Pricing per person, travel fees, and minimum number of services?',
      'When is the trial, and is it included?',
    ],
    tips: ['Schedule the trial on the same day as your engagement photos or a dress fitting.'],
  },
  {
    id: 'stationery',
    name: 'Save-the-dates & invitations',
    icon: '💌',
    bookMonths: [9, 6],
    budgetPct: 2,
    vendor: true,
    searchTerm: 'wedding invitations stationery',
    why: 'Save-the-dates go out 8–12 months before (do this ASAP for October 2027). Invitations go out 6–8 weeks before; RSVPs due ~4 weeks before.',
    questions: [
      'Lead time for save-the-dates and invitations? Do you do addressing and mailing?',
      'Pricing for about {{guests}} households-worth of invitations?',
    ],
    tips: ['Digital save-the-dates (Zola, Joy, Paperless Post) are free/cheap and fast — then print only the invitations.'],
  },
  {
    id: 'rings',
    name: 'Wedding rings',
    icon: '💍',
    bookMonths: [6, 3],
    budgetPct: 2,
    vendor: true,
    searchTerm: 'wedding bands jeweller',
    why: 'Custom bands and engraving take 4–8 weeks; resizing can take longer.',
    questions: ['Lead time for wedding bands and engraving? Our wedding is {{date}}.'],
    tips: ['Get both rings insured, and add them to home/renter\'s insurance.'],
  },
  {
    id: 'transport',
    name: 'Transportation',
    icon: '🚐',
    bookMonths: [6, 4],
    budgetPct: 1.5,
    vendor: true,
    searchTerm: 'wedding limo shuttle',
    why: 'Needed if ceremony and reception are in different places, or to shuttle guests from hotels.',
    questions: [
      'Are you available on {{dateQ}}? Hourly rates and minimum hours?',
      'Vehicle sizes for shuttling about {{guests}} guests between ceremony, reception and hotels?',
    ],
    tips: ['A guest shuttle reduces drink-driving risk and keeps the timeline on track.'],
  },
  {
    id: 'hotel',
    name: 'Hotel room block',
    icon: '🏨',
    bookMonths: [10, 8],
    budgetPct: 0,
    vendor: true,
    searchTerm: 'hotels wedding room block',
    why: 'Free for you in most cases. Reserve a courtesy block near the venue for out-of-town guests, especially around fall long weekends.',
    questions: [
      'Do you offer a courtesy (no-penalty) room block for a wedding on {{dateQ}}?',
      'Group rate, cut-off date, and attrition policy?',
    ],
    tips: ['Ask for a courtesy block with no attrition penalty so you are not on the hook for unbooked rooms.'],
  },
  {
    id: 'favors',
    name: 'Favours & gifts',
    icon: '🎁',
    bookMonths: [3, 1],
    budgetPct: 1.5,
    vendor: false,
    searchTerm: 'wedding favours',
    why: 'Gifts for the wedding party and parents, plus optional guest favours.',
    questions: [],
    tips: ['Most guests leave favours behind — consider an edible favour or a donation instead.'],
  },
  {
    id: 'contingency',
    name: 'Contingency buffer',
    icon: '🛟',
    bookMonths: [0, 0],
    budgetPct: 5,
    vendor: false,
    searchTerm: '',
    why: 'Taxes, service charges, tips, and surprises. Almost every couple goes over budget; this keeps you honest.',
    questions: [],
    tips: ['Budget vendor tips (often 10–20% for catering staff, $50–$100+ for drivers/musicians) here.'],
  },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>

export interface ChecklistItem {
  id: string
  /** months before wedding this should be done by (fractions allowed: 0.25 ≈ 1 week) */
  monthsBefore: number
  title: string
  detail?: string
  category?: CategoryId
  /** only show for certain ceremony types */
  onlyFor?: Array<'catholic' | 'religious' | 'civil' | 'undecided'>
}

export const CHECKLIST: ChecklistItem[] = [
  // 12+ months
  { id: 'budget', monthsBefore: 12, title: 'Agree on total budget and who is contributing', detail: 'Have the money conversation with both families first; it shapes every other decision.' },
  { id: 'guestdraft', monthsBefore: 12, title: 'Draft the guest list (A-list and B-list)', detail: 'Guest count drives venue size and catering cost more than anything else.' },
  { id: 'priorities', monthsBefore: 12, title: 'Pick your top 3 priorities together', detail: 'Spend on these, save on the rest.' },
  { id: 'priest', monthsBefore: 12, title: 'Meet your parish priest and book the church date', detail: 'Bring both baptismal dates/parishes. Ask about marriage prep (Pre-Cana) dates.', category: 'ceremony', onlyFor: ['catholic'] },
  { id: 'prepcourse', monthsBefore: 11, title: 'Register for marriage prep with your Ottawa parish', detail: 'Your home parish (where you live) runs the marriage prep and builds the prenuptial file, even if the wedding is in another diocese.', onlyFor: ['catholic'] },
  { id: 'churchaccept', monthsBefore: 11, title: 'Get written confirmation the wedding church accepts your Ottawa prep course', detail: 'Ask the receiving pastor directly. Also confirm they marry non-parishioners and what fee or offering they expect.', category: 'ceremony', onlyFor: ['catholic'] },
  { id: 'prenupfile', monthsBefore: 3, title: 'Ask your Ottawa parish to send the prenuptial file through the chancery', detail: 'Ottawa parish → Archdiocese of Ottawa-Cornwall chancery (visum) → the wedding diocese’s chancery → wedding parish. Allow 1–2+ months; ask the wedding parish for their deadline.', onlyFor: ['catholic'] },
  { id: 'ceremonysite', monthsBefore: 11, title: 'Book ceremony location and officiant', category: 'ceremony', onlyFor: ['religious', 'civil', 'undecided'] },
  { id: 'venue', monthsBefore: 12, title: 'Tour and book the reception venue', detail: 'Lock the date. Sign a contract and pay the deposit.', category: 'venue' },
  { id: 'planner', monthsBefore: 11, title: 'Hire a planner or day-of coordinator', category: 'planner' },
  { id: 'insurance', monthsBefore: 11, title: 'Buy wedding event insurance', detail: 'Usually under $300; covers vendor no-shows, cancellations and liability (many venues require liability coverage).' },
  { id: 'photo', monthsBefore: 11, title: 'Book photographer (and videographer)', category: 'photo' },
  { id: 'catering', monthsBefore: 10, title: 'Book caterer and bar service (if not in-house)', category: 'catering' },
  { id: 'music', monthsBefore: 10, title: 'Book DJ or band', category: 'music' },
  { id: 'website', monthsBefore: 10, title: 'Set up a wedding website', detail: 'Free on Zola/Joy/The Knot. Holds date, travel, hotel block, registry, RSVP.' },
  { id: 'std', monthsBefore: 9, title: 'Send save-the-dates', detail: 'October is busy for guests too (Thanksgiving weekend, other weddings). Tell them early.', category: 'stationery' },
  { id: 'party', monthsBefore: 10, title: 'Ask your wedding party' },
  // 9–6 months
  { id: 'dress', monthsBefore: 9, title: 'Shop for and order the wedding dress', detail: 'Made-to-order takes 4–6 months. Order by ~8 months out at the latest.', category: 'dress' },
  { id: 'hotel', monthsBefore: 9, title: 'Reserve a hotel room block', category: 'hotel' },
  { id: 'florist', monthsBefore: 8, title: 'Book florist', category: 'florist' },
  { id: 'beauty', monthsBefore: 8, title: 'Book hair and makeup', category: 'beauty' },
  { id: 'precana', monthsBefore: 8, title: 'Register for and complete marriage preparation (Pre-Cana)', detail: 'Courses fill up; many are weekend retreats or multi-week sessions.', onlyFor: ['catholic'] },
  { id: 'engagement', monthsBefore: 8, title: 'Do engagement photos', category: 'photo' },
  { id: 'registry', monthsBefore: 7, title: 'Create your gift registry' },
  { id: 'cake', monthsBefore: 6, title: 'Book cake / dessert baker', category: 'cake' },
  { id: 'rentals', monthsBefore: 6, title: 'Book rentals, lighting, tent/heaters if needed', category: 'rentals' },
  { id: 'honeymoon', monthsBefore: 6, title: 'Plan and book the honeymoon', detail: 'Check passport expiry dates now.' },
  { id: 'officiant', monthsBefore: 6, title: 'Confirm officiant and ceremony structure', category: 'officiant' },
  { id: 'partyattire', monthsBefore: 6, title: 'Choose bridesmaid dresses' },
  // 5–3 months
  { id: 'transport', monthsBefore: 5, title: 'Book transportation / guest shuttle', category: 'transport' },
  { id: 'invites', monthsBefore: 4, title: 'Order invitations', category: 'stationery' },
  { id: 'suits', monthsBefore: 4, title: 'Order suits / book tux rentals', category: 'suits' },
  { id: 'rings', monthsBefore: 4, title: 'Buy wedding rings', category: 'rings' },
  { id: 'menu', monthsBefore: 4, title: 'Menu tasting and finalize menu', category: 'catering' },
  { id: 'baptism', monthsBefore: 4, title: 'Request new baptismal certificates', detail: 'Must be issued within ~6 months of the wedding. Request from the parish where you were baptized.', onlyFor: ['catholic'] },
  { id: 'hmtrial', monthsBefore: 3, title: 'Hair and makeup trial', category: 'beauty' },
  { id: 'fittings', monthsBefore: 3, title: 'First dress fitting', detail: 'Plan 2–3 fittings over 6–10 weeks.', category: 'dress' },
  { id: 'readings', monthsBefore: 3, title: 'Choose readings, music, and vows' },
  // 2–1 months
  { id: 'sendinvites', monthsBefore: 2, title: 'Mail invitations (RSVP due 4 weeks before)', category: 'stationery' },
  { id: 'licence', monthsBefore: 1.5, title: 'Apply for marriage licence', detail: 'Ontario: valid 90 days, ~$140–$180. Skip if your church publishes banns.', category: 'officiant' },
  { id: 'timeline', monthsBefore: 1.5, title: 'Write day-of timeline and share with vendors' },
  { id: 'gifts', monthsBefore: 1, title: 'Buy wedding party and parent gifts', category: 'favors' },
  { id: 'seating', monthsBefore: 1, title: 'Chase RSVPs and make seating chart' },
  { id: 'finalcount', monthsBefore: 0.75, title: 'Give final guest count to caterer & venue', category: 'catering' },
  { id: 'payments', monthsBefore: 0.5, title: 'Confirm all vendors, final payments, tip envelopes' },
  { id: 'rehearsal', monthsBefore: 0.1, title: 'Rehearsal and rehearsal dinner' },
  { id: 'aftercert', monthsBefore: -1, title: 'Order marriage certificate; start name changes; send thank-you cards' },
]

export interface Recommendation {
  title: string
  body: string
  level: 'urgent' | 'important' | 'idea'
}
