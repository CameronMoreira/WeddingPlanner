import { CATEGORIES, CATEGORY_BY_ID, CHECKLIST, type CategoryId, type ChecklistItem, type Recommendation } from './data/knowledge'
import type { AppState, Prefs, Vendor } from './types'

export const today = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/** If no exact date yet, plan against Oct 1 2027 (the earliest date in the window = conservative deadlines). */
export function weddingDate(p: Prefs): Date {
  if (p.date) {
    const [y, m, d] = p.date.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return new Date(2027, 9, 1)
}

export function monthsBefore(wedding: Date, months: number): Date {
  const d = new Date(wedding)
  const whole = Math.trunc(months)
  d.setMonth(d.getMonth() - whole)
  d.setDate(d.getDate() - Math.round((months - whole) * 30))
  return d
}

export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000)

export const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
export const fmtLongDate = (d: Date) =>
  d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export function money(n: number, currency = 'CAD') {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0)
  } catch {
    return '$' + Math.round(n || 0).toLocaleString()
  }
}

/** Saturdays (and notable dates) in October 2027 for the date picker helper. */
export function octoberDates(country: Prefs['country']) {
  const out: { iso: string; label: string; note?: string }[] = []
  for (let day = 1; day <= 31; day++) {
    const d = new Date(2027, 9, day)
    const dow = d.getDay()
    if (dow !== 5 && dow !== 6 && dow !== 0) continue
    const iso = `2027-10-${String(day).padStart(2, '0')}`
    let note: string | undefined
    if (dow === 6) note = 'Saturday · peak price'
    if (dow === 5) note = 'Friday · often 20–30% cheaper'
    if (dow === 0) note = 'Sunday · often the cheapest'
    if (country === 'Canada' && day >= 8 && day <= 10) note += ' · Thanksgiving long weekend (Mon Oct 11)'
    if (country === 'USA' && day >= 8 && day <= 10) note += ' · Columbus/Indigenous Peoples\' Day weekend'
    if (day >= 29) note += ' · Halloween weekend'
    out.push({ iso, label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }), note })
  }
  return out
}

export type Urgency = 'overdue' | 'now' | 'soon' | 'later' | 'done'

export interface CategoryPlan {
  id: CategoryId
  idealStart: Date
  deadline: Date
  urgency: Urgency
  booked: boolean
  vendorCount: number
  contactedCount: number
}

export function categoryPlans(state: AppState): CategoryPlan[] {
  const w = weddingDate(state.prefs)
  const now = today()
  return CATEGORIES.filter((c) => c.vendor && !(c.id === 'ceremony' && state.prefs.sameVenue))
    .map((c) => {
      const vs = state.vendors.filter((v) => v.category === c.id)
      const booked = vs.some((v) => v.status === 'booked')
      const idealStart = monthsBefore(w, c.bookMonths[0])
      const deadline = monthsBefore(w, c.bookMonths[1])
      let urgency: Urgency
      if (booked) urgency = 'done'
      else if (now > deadline) urgency = 'overdue'
      else if (now >= idealStart) urgency = 'now'
      else if (daysBetween(now, idealStart) <= 60) urgency = 'soon'
      else urgency = 'later'
      return {
        id: c.id,
        idealStart,
        deadline,
        urgency,
        booked,
        vendorCount: vs.length,
        contactedCount: vs.filter((v) => v.status !== 'idea').length,
      }
    })
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
}

export interface TaskView extends ChecklistItem {
  due: Date
  done: boolean
  overdue: boolean
}

export function tasks(state: AppState): TaskView[] {
  const w = weddingDate(state.prefs)
  const now = today()
  return CHECKLIST.filter((t) => !t.onlyFor || t.onlyFor.includes(state.prefs.ceremonyType))
    .filter((t) => !(state.prefs.sameVenue && t.id === 'ceremonysite'))
    .map((t) => {
      const due = monthsBefore(w, t.monthsBefore)
      const booked = t.category ? state.vendors.some((v) => v.category === t.category && v.status === 'booked') : false
      const done = !!state.tasks[t.id] || (booked && /^Book|^Hire/.test(t.title))
      return { ...t, due, done, overdue: !done && due < now }
    })
    .sort((a, b) => a.due.getTime() - b.due.getTime())
}

export function budgetPlanned(state: AppState, id: CategoryId) {
  const line = state.budget[id]
  if (line?.planned != null) return line.planned
  return Math.round((state.prefs.budget * CATEGORY_BY_ID[id].budgetPct) / 100)
}

export function budgetCommitted(state: AppState, id: CategoryId) {
  const line = state.budget[id]
  if (line?.actual != null) return line.actual
  const booked = state.vendors.filter((v) => v.category === id && v.status === 'booked')
  return booked.reduce((s, v) => s + (v.quote || 0), 0)
}

/* ------------------------------------------------------------------ */
/* Recommendations — "what am I missing?"                              */
/* ------------------------------------------------------------------ */

export function recommendations(state: AppState): Recommendation[] {
  const p = state.prefs
  const out: Recommendation[] = []
  const w = weddingDate(p)
  const daysLeft = daysBetween(today(), w)
  const plans = categoryPlans(state)
  const overdue = plans.filter((x) => x.urgency === 'overdue').map((x) => CATEGORY_BY_ID[x.id].name)

  if (!p.date)
    out.push({
      level: 'urgent',
      title: 'Pick 2–3 candidate dates, not one',
      body: 'You can\'t book anything without a date, and the date is really decided by venue availability. Shortlist a few October 2027 dates (including a Friday or Sunday) and let the first great venue that has one of them decide. Deadlines below assume Oct 1, 2027 until you set a date.',
    })

  if (overdue.length)
    out.push({
      level: 'urgent',
      title: `Compressed timeline: ${overdue.length} booking window${overdue.length === 1 ? ' has' : 's have'} already passed`,
      body: `With ~${Math.round(daysLeft / 30)} months to go, these are behind the "ideal" schedule: ${overdue.join(', ')}. That's normal for an under-a-year engagement — it just means you inquire with many vendors in parallel this week instead of one at a time. Use Outreach to email every shortlisted vendor in a category at once.`,
    })

  out.push({
    level: 'urgent',
    title: 'Book the venue first, then everyone else in a 2-week sprint',
    body: 'Photographers, DJs, planners and caterers will ask "what is your date and venue?" before quoting. Lock the venue, then send all other inquiries the same week.',
  })

  if (p.ceremonyType === 'catholic')
    out.push({
      level: 'urgent',
      title: 'Contact your parish this week',
      body: 'Most dioceses ask couples to meet the priest at least 12 months before the wedding (e.g. Archdiocese of Toronto policy), and marriage-prep courses fill up. If you are under a year, call anyway — most parishes will work with you, but get on the calendar before booking a reception venue so the times line up. You will also need baptismal certificates issued within ~6 months of the wedding.',
    })

  if (p.ceremonyType === 'undecided')
    out.push({
      level: 'important',
      title: 'Decide ceremony type early',
      body: 'A church ceremony has its own lead time and requirements (and affects timing between ceremony and reception). A ceremony at the reception venue is simpler to coordinate.',
    })

  out.push({
    level: 'important',
    title: 'Hire at least a day-of / month-of coordinator',
    body: 'You said you have little planning experience and little time. A coordinator is usually 2–4% of budget and prevents the most common day-of failures. A partial planner also knows which local vendors still have October dates.',
  })

  if (p.openToFridaySunday)
    out.push({
      level: 'important',
      title: 'Ask every venue to quote a Friday and a Sunday',
      body: 'October is the most popular wedding month. Friday/Sunday dates are commonly 20–30% cheaper and much more likely to still be available.',
    })

  if (p.budget > 0 && p.guests > 0) {
    const perGuest = p.budget / p.guests
    if (perGuest < 200)
      out.push({
        level: 'important',
        title: `Your budget is about ${money(perGuest, p.currency)} per guest`,
        body: 'That is tight for a full-service Saturday wedding in peak season. Your biggest levers are guest count, day of week, and an all-inclusive venue. Cutting 20 guests typically saves more than cutting flowers entirely.',
      })
  }

  if (p.country === 'Canada')
    out.push({
      level: 'important',
      title: 'Watch Thanksgiving weekend (Oct 9–11, 2027)',
      body: 'A long weekend helps out-of-town guests travel, but hotels fill up and families have competing plans. Halloween weekend (Oct 29–31) is another one to consider carefully.',
    })

  if (p.outdoor)
    out.push({
      level: 'important',
      title: 'October outdoors: plan for cold, rain and early sunset',
      body: 'Book a tent and heaters (or an indoor backup room) with the venue. Sunset is around 6–7 pm in early October and earlier later in the month, so schedule the ceremony and photos in daylight.',
    })

  out.push(
    {
      level: 'important',
      title: 'Get wedding insurance once you pay the first deposit',
      body: 'Typically a few hundred dollars. Covers vendor bankruptcy/no-shows, weather cancellation, and the liability coverage many venues require.',
    },
    {
      level: 'idea',
      title: 'Read every contract for these 5 things',
      body: 'Date & times, exactly what\'s included, total price with tax/service charges, payment schedule, and cancellation/postponement terms. Put deposit due dates into your calendar.',
    },
    {
      level: 'idea',
      title: 'Use a dedicated wedding email address',
      body: 'Vendors reply fast and send lots of follow-ups. A shared Gmail like firstnames.wedding@gmail.com keeps both of you in the loop and keeps your personal inbox clean.',
    },
    {
      level: 'idea',
      title: 'Budget the hidden costs',
      body: 'Service charges (15–20%), taxes (13% HST in Ontario), vendor tips, alterations, marriage licence, postage, and vendor meals. The 5% contingency line is for these.',
    },
    {
      level: 'idea',
      title: 'Honeymoon and rings are often outside the wedding budget',
      body: 'Decide whether they come out of this budget or a separate one so you don\'t get surprised later. Check passport expiry dates now.',
    },
  )
  return out
}

/* ------------------------------------------------------------------ */
/* Email templates & mail merge                                       */
/* ------------------------------------------------------------------ */

export interface Template {
  id: string
  name: string
  audience: 'vendor' | 'guest'
  subject: string
  body: string
}

export function vendorInquiryTemplate(cat: CategoryId): Template {
  const c = CATEGORY_BY_ID[cat]
  const qs = c.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
  return {
    id: `inquiry-${cat}`,
    name: `${c.name} — first inquiry`,
    audience: 'vendor',
    subject: `Wedding inquiry — {{date}} — {{couple}}`,
    body: `Hi {{contact}},

My name is {{myName}}, and my partner and I ({{couple}}) are getting married on {{date}}{{locationPhrase}}. We're expecting about {{guests}} guests{{stylePhrase}}, and we came across {{vendor}} while planning.

Could you let us know your availability and pricing? A few questions:

${qs}

${c.id === 'venue' ? "We're flexible on the exact date within October 2027 if that helps with availability or pricing.\n\n" : ''}Thanks so much — we're hoping to make decisions over the next couple of weeks.

Best,
{{myName}}
{{phone}}`,
  }
}

export const GENERIC_TEMPLATES: Template[] = [
  {
    id: 'followup',
    name: 'Follow-up (no reply yet)',
    audience: 'vendor',
    subject: 'Following up — wedding inquiry for {{date}}',
    body: `Hi {{contact}},

Just following up on my earlier message about our wedding on {{date}}{{locationPhrase}} (about {{guests}} guests). Are you still available, and could you share your pricing?

Thanks!
{{myName}}
{{phone}}`,
  },
  {
    id: 'decline',
    name: 'Polite "we went another way"',
    audience: 'vendor',
    subject: 'Thank you — {{date}} wedding',
    body: `Hi {{contact}},

Thank you so much for the time and the quote for our wedding. We've decided to go in a different direction, but we really appreciated your help and responsiveness.

All the best,
{{myName}}`,
  },
  {
    id: 'save-the-date',
    name: 'Save the date (guests)',
    audience: 'guest',
    subject: 'Save the date — {{couple}} — {{date}}',
    body: `Hi {{firstName}},

We're getting married! Please save the date: {{date}}{{locationPhrase}}.

A formal invitation will follow. We'd love to celebrate with you.

With love,
{{couple}}`,
  },
  {
    id: 'rsvp-reminder',
    name: 'RSVP reminder (guests)',
    audience: 'guest',
    subject: 'RSVP reminder — {{couple}}\'s wedding',
    body: `Hi {{firstName}},

A friendly reminder to RSVP for our wedding on {{date}}. We need final numbers for the caterer soon — could you let us know by reply?

Thank you!
{{couple}}`,
  },
]

export function dateText(p: Prefs) {
  return p.date ? fmtLongDate(weddingDate(p)) : p.dateFlexText || 'October 2027'
}

export function mergeFields(state: AppState, target: { name: string; contact?: string; category?: CategoryId }) {
  const p = state.prefs
  const couple = [p.partner1, p.partner2].filter(Boolean).join(' & ') || 'we'
  const first = (target.contact || target.name || '').trim().split(/\s+/)[0]
  return {
    vendor: target.name || 'your team',
    contact: target.contact?.trim() || 'there',
    firstName: first || 'there',
    couple,
    myName: p.myName || p.partner1 || '',
    phone: p.phone || '',
    date: dateText(p),
    guests: String(p.guests || ''),
    location: p.location,
    locationPhrase: p.location ? ` in ${p.location}` : '',
    style: p.style,
    stylePhrase: p.style ? ` and are going for a ${p.style} feel` : '',
    budget: target.category ? money(budgetPlanned(state, target.category), p.currency) : '',
  } as Record<string, string>
}

export function render(tpl: string, fields: Record<string, string>) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => fields[k] ?? '').replace(/\n{3,}/g, '\n\n')
}

export const MERGE_FIELD_HELP = ['vendor', 'contact', 'firstName', 'couple', 'myName', 'phone', 'date', 'guests', 'location', 'style', 'budget']

export function gmailComposeUrl(to: string, subject: string, body: string) {
  const q = new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body })
  return `https://mail.google.com/mail/?${q.toString()}`
}

export function mailtoUrl(to: string, subject: string, body: string, bcc?: string) {
  const parts = [`subject=${encodeURIComponent(subject)}`, `body=${encodeURIComponent(body)}`]
  if (bcc) parts.push(`bcc=${encodeURIComponent(bcc)}`)
  return `mailto:${encodeURIComponent(to)}?${parts.join('&')}`
}

export function vendorSearchLinks(cat: CategoryId, location: string) {
  const c = CATEGORY_BY_ID[cat]
  const loc = location || 'near me'
  const q = encodeURIComponent(`${c.searchTerm} ${loc}`)
  return [
    { label: 'Google Maps', url: `https://www.google.com/maps/search/${q}` },
    { label: 'Google', url: `https://www.google.com/search?q=${q}` },
    { label: 'WeddingWire', url: `https://www.google.com/search?q=${q}+site%3Aweddingwire.ca+OR+site%3Aweddingwire.com` },
    { label: 'The Knot / Zola', url: `https://www.google.com/search?q=${q}+site%3Atheknot.com+OR+site%3Azola.com` },
  ]
}

export function vendorsInGroup(state: AppState, cat: CategoryId | 'all', statuses: Vendor['status'][]) {
  return state.vendors.filter((v) => (cat === 'all' || v.category === cat) && statuses.includes(v.status) && v.email)
}
