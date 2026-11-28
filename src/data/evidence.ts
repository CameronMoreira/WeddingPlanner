import type { CategoryId } from './knowledge'

/**
 * The research behind the timeline: for each rule the app uses, what the sources say.
 * Gathered Nov 2026 via web research on wedding planning guides, retailers, provincial and
 * municipal pages, and Catholic parish/diocese pages. Where the app's number is a planning
 * convention rather than something a source states, it says so.
 */

export interface Evidence {
  id: string
  topic: string
  /** what the app does */
  appRule: string
  findings: { source: string; url: string; says: string }[]
  /** sourced = sources agree with the rule; mixed = sources differ or only partly cover it; convention = common practice, not separately sourced */
  strength: 'sourced' | 'mixed' | 'convention'
  note?: string
  categories?: CategoryId[]
  tasks?: string[]
}

export const EVIDENCE: Evidence[] = [
  {
    id: 'season',
    topic: 'Why October needs an early start',
    appRule: 'Treats October as peak season, and suggests asking venues about Fridays and Sundays.',
    strength: 'sourced',
    findings: [
      { source: 'The Knot', url: 'https://theknot.com/content/less-expensive-days-for-weddings', says: 'Fall is the most popular season, and October is the top month for weddings.' },
      { source: 'Joy', url: 'https://withjoy.com/blog/wedding-planning-timeline/', says: 'Peak season runs May through October; popular venues and peak dates need more lead time.' },
      {
        source: 'Star Tribune',
        url: 'https://www.startribune.com/minnesota-wedding-venue-book-budget-affordable-how-to-diy-planner-advice/601460927',
        says: 'One venue reported about 27% off for a Friday and 32% off for a Sunday versus Saturday, May–October.',
      },
    ],
    note: 'Discount figures come from individual venues and vary by market. Ask each venue to quote several days.',
  },
  {
    id: 'venue',
    topic: 'Reception venue',
    appRule: 'Ideal booking window 18 to 12 months before the wedding; book it first.',
    strength: 'sourced',
    categories: ['venue'],
    tasks: ['venue'],
    findings: [
      { source: 'Joy', url: 'https://withjoy.com/blog/wedding-planning-timeline/', says: '14–18 months for popular venues and peak-season dates; the venue is the most time-sensitive booking.' },
      { source: 'Bridebook (Canada)', url: 'https://app.bridebook.com/ca-en/article/wedding-planning-timeline-canada', says: '12–18 months is usually enough to secure a popular venue and in-demand vendors.' },
      { source: 'D Magazine', url: 'https://www.dmagazine.com/publications/d-weddings/2018/spring-summer/the-ultimate-wedding-planning-guide/', says: 'The 12-month checklist starts with budget, guest list, venue and officiant.' },
    ],
    note: 'Under a year out you\'re past the ideal window, which is why the app marks it "Behind — book ASAP" rather than impossible.',
  },
  {
    id: 'church',
    topic: 'Catholic church and marriage preparation',
    appRule: 'Meet the priest and book the church about 12 months out (window 12–10 months); register for marriage prep right away.',
    strength: 'sourced',
    categories: ['ceremony'],
    tasks: ['priest', 'prepcourse', 'precana', 'churchaccept'],
    findings: [
      {
        source: 'St. Joseph the Worker (Archdiocese of Toronto)',
        url: 'https://stjosephtheworkerth.archtoronto.org/en/parish-life/parish-sacraments/marriage/',
        says: 'Archdiocesan policy asks couples to meet a parish priest at least one year before the wedding; a marriage preparation course is required.',
      },
      { source: 'Archdiocese of Toronto', url: 'https://www.archtoronto.org/marriageprep', says: 'Weddings in its parishes require an approved marriage preparation program.' },
      { source: 'Christ the King Cathedral (Diocese of Hamilton)', url: 'https://ctkbasilica.ca/sacraments/marriage/', says: 'Contact the parish one year ahead; the cathedral doesn\'t marry couples living outside the diocese.' },
      { source: 'St. Mary\'s (Diocese of Hamilton)', url: 'https://stmaryshamilton.hamiltondiocese.com/?p=858', says: 'Contact the parish at least 9 months before the wedding.' },
      { source: 'All Saints, Etobicoke', url: 'https://allsaintset.archtoronto.org/en/our-faith/sacraments--sacramentals/marriage/', says: 'A course taken at another parish needs a completion certificate.' },
    ],
    note: 'Requirements are set by each diocese and parish. Whether a GTA church accepts an Ottawa course is up to that pastor, which is why the timeline asks you to get it in writing.',
  },
  {
    id: 'prenup',
    topic: 'Sending your prenuptial file to another diocese',
    appRule: 'Ask your Ottawa parish to send the file about 3 months before the wedding.',
    strength: 'mixed',
    tasks: ['prenupfile'],
    findings: [
      {
        source: 'Our Lady of Perpetual Help (Archdiocese of Toronto)',
        url: 'https://olperpetualhelpto.archtoronto.org/en/our-faith/sacraments--sacramentals/marriage/',
        says: 'Marrying in another diocese works like marrying locally; documents are sent between the chanceries of the dioceses involved.',
      },
      { source: 'St. Patrick Basilica, Ottawa', url: 'https://basilica.ca/marrying-at-saint-patrick-basilica', says: 'For a wedding in another diocese, the home parish prepares and completes the file.' },
      { source: 'Archdiocese of Denver (example of the process)', url: 'https://archden.org/wp-content/uploads/2022/12/Pre-Marriage-File-2022-Fillable.pdf', says: 'Files for weddings outside the archdiocese go to the chancery for a "visum", then to the receiving diocese.' },
      { source: 'Diocese of Phoenix (example lead time)', url: 'https://dphx.org/canonical-services-and-the-tribunal/marriage-information/', says: 'Asks for out-of-diocese files at least 30 days ahead (90 days for weddings abroad).' },
    ],
    note: 'No Ottawa-Cornwall page stated a lead time. The 3-month timing is a cautious buffer based on other dioceses; ask the wedding parish for its deadline.',
  },
  {
    id: 'baptism',
    topic: 'Baptismal certificates',
    appRule: 'Request new certificates about 4 months before the wedding.',
    strength: 'sourced',
    tasks: ['baptism'],
    findings: [
      {
        source: 'St. Joseph the Worker (Archdiocese of Toronto)',
        url: 'https://stjosephtheworkerth.archtoronto.org/en/parish-life/parish-sacraments/marriage/',
        says: 'A Catholic must present a baptismal certificate issued within six months before the marriage.',
      },
    ],
    note: 'Four months leaves time for the baptismal parish to reply while staying inside the six-month window.',
  },
  {
    id: 'photo',
    topic: 'Photographer and videographer',
    appRule: 'Book 12 to 9 months before (video 12–8).',
    strength: 'sourced',
    categories: ['photo', 'video'],
    tasks: ['photo'],
    findings: [
      { source: 'Joy', url: 'https://withjoy.com/blog/wedding-planning-timeline/', says: 'Photographers 10–12 months out.' },
      { source: 'D Magazine', url: 'https://www.dmagazine.com/publications/d-weddings/2018/spring-summer/the-ultimate-wedding-planning-guide/', says: 'Photographer and videographer 8–10 months out.' },
    ],
  },
  {
    id: 'catering',
    topic: 'Caterer (if the venue isn\'t all-inclusive)',
    appRule: 'Book 12 to 9 months before.',
    strength: 'mixed',
    categories: ['catering'],
    tasks: ['catering'],
    findings: [
      { source: 'Joy', url: 'https://withjoy.com/blog/wedding-planning-timeline/', says: 'Caterer 9–10 months out.' },
      { source: 'AOL (planner interview)', url: 'https://www.aol.com/lifestyle/heres-exactly-book-vendors-stress-193000719.html', says: 'Outside caterers 6–12 months out; off-peak dates are more flexible.' },
    ],
    note: 'The app uses the earlier end of the range because October is peak season.',
  },
  {
    id: 'planner',
    topic: 'Planner or day-of coordinator',
    appRule: 'Full or partial planner up to 14 months out; a month-of coordinator can still be booked about 6 months out.',
    strength: 'mixed',
    categories: ['planner'],
    tasks: ['planner'],
    findings: [{ source: 'AOL (planner interview)', url: 'https://www.aol.com/lifestyle/heres-exactly-book-vendors-stress-193000719.html', says: 'Planners typically start with couples 12–18 months before the wedding.' }],
    note: 'The 6-month end is a convention for month-of coordinators, not from a source.',
  },
  {
    id: 'beauty',
    topic: 'Hair and makeup',
    appRule: 'Book 9 to 6 months before; trial about 3 months out.',
    strength: 'sourced',
    categories: ['beauty'],
    tasks: ['beauty', 'hmtrial'],
    findings: [{ source: 'AOL (planner interview)', url: 'https://www.aol.com/lifestyle/heres-exactly-book-vendors-stress-193000719.html', says: 'Hair and makeup pros 6–12 months out.' }],
  },
  {
    id: 'dress',
    topic: 'Wedding dress and alterations',
    appRule: 'Order 10 to 8 months before; first fitting about 3 months out.',
    strength: 'sourced',
    categories: ['dress'],
    tasks: ['dress', 'fittings'],
    findings: [
      { source: 'WeddingWire', url: 'https://www.weddingwire.com/wedding-ideas/wedding-dress-timeline', says: 'Shop 8–12 months ahead; made-to-order gowns take 4–6 months to produce.' },
      { source: 'Azazie', url: 'https://www.azazie.com/blog/how-long-before-the-wedding-should-i-order-my-wedding-dress/', says: 'Order 6–12 months in advance.' },
      { source: 'David\'s Bridal', url: 'https://www.davidsbridal.com/content/wedding-planning/the-wedding-dress-alterations-timeline', says: 'Alterations start about 2–3 months out, usually three fittings 4–6 weeks apart.' },
    ],
  },
  {
    id: 'std',
    topic: 'Save-the-dates',
    appRule: 'Send about 9 months before.',
    strength: 'mixed',
    categories: ['stationery'],
    tasks: ['std'],
    findings: [{ source: 'Joy', url: 'https://withjoy.com/blog/wedding-planning-timeline/', says: 'Send save-the-dates 10–12 months ahead, earlier for destination weddings.' }],
    note: 'The app uses 9 months because you are already under a year out. Send them as soon as your date and city are confirmed.',
  },
  {
    id: 'licence',
    topic: 'Ontario marriage licence',
    appRule: 'Apply about 6 weeks before the wedding.',
    strength: 'sourced',
    categories: ['officiant'],
    tasks: ['licence'],
    findings: [
      { source: 'Ontario.ca', url: 'https://www.ontario.ca/page/getting-married', says: 'A licence is valid for 3 months from the date it was issued.' },
      { source: 'City of Toronto', url: 'https://www.toronto.ca/services-payments/venues-facilities-bookings/getting-married/applying-for-a-marriage-licence/', says: 'Valid for 90 days; no waiting period; a church can publish banns instead.' },
      { source: 'City of Ottawa', url: 'https://ottawa.ca/en/living-ottawa/laws-licences-and-permits/marriages-deaths-and-oaths/getting-marriage-licence', says: 'Ottawa\'s licence office and current fee.' },
    ],
    note: 'Six weeks keeps you well inside the 3-month validity with time to spare. Fees vary by city (about $140–$180).',
  },
  {
    id: 'convention',
    topic: 'Everything else',
    appRule:
      'Florist (10–6 months), DJ/band (12–8), cake (8–4), rentals (8–5), hotel block (10–8), transportation (6–4), suits (6–3), rings (6–3), invitations mailed 6–8 weeks before with RSVPs 4 weeks before. General to-dos are placed by what they unlock: budget, guest list and priorities first because they decide the venue; insurance with your first big deposit; website before save-the-dates; final confirmations, RSVPs and rehearsal in the last month.',
    strength: 'convention',
    categories: ['florist', 'music', 'cake', 'rentals', 'hotel', 'transport', 'suits', 'rings', 'favors'],
    tasks: [
      'florist', 'music', 'cake', 'rentals', 'hotel', 'transport', 'suits', 'rings', 'invites', 'sendinvites', 'gifts',
      'budget', 'guestdraft', 'priorities', 'insurance', 'website', 'party', 'registry', 'honeymoon', 'partyattire', 'readings',
      'timeline', 'seating', 'finalcount', 'payments', 'rehearsal', 'aftercert',
    ],
    findings: [{ source: 'The Knot 12-month countdown', url: 'https://theknot.com/content/12-month-wedding-planning-countdown', says: 'General month-by-month structure for a 12-month engagement.' }],
    note: 'These windows are common planning practice used across wedding guides, but I didn\'t find a specific source for each number. Treat them as sensible defaults and follow what each vendor tells you about their lead time.',
  },
]

export function evidenceFor(taskId: string, category?: CategoryId) {
  return EVIDENCE.find((e) => e.tasks?.includes(taskId)) ?? (category ? EVIDENCE.find((e) => e.categories?.includes(category)) : undefined)
}
