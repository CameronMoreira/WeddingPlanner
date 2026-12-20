import { useEffect, useMemo, useState } from 'react'
import { VENUES, TAX_SERVICE_MULTIPLIER, STANDARD_EXTRAS, costBreakdown, isPriced, venueEstimate, type PricedVenue, type VenueInfo, type VenueType } from '../data/venues'
import { budgetPlanned, daysBetween, money, weddingDate } from '../plan'
import { uid } from '../store'
import { STATIC_SITE } from '../env'
import type { AppState, Availability, VenueNote } from '../types'
import type { Update } from '../App'
import { GiftBreakEven } from './GiftBreakEven'

/* ---------------- live website preview ---------------- */

interface SitePreview {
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

const previewCache = new Map<string, Promise<SitePreview>>()

/** hosted build: previews saved by `npm run snapshot:previews` (public/previews.json) */
let snapshot: Promise<Record<string, SitePreview>> | null = null
const loadSnapshot = () =>
  (snapshot ??= fetch(`${import.meta.env.BASE_URL}previews.json`)
    .then((r): Promise<Record<string, SitePreview>> | Record<string, SitePreview> => (r.ok ? r.json() : {}))
    .catch(() => ({}) as Record<string, SitePreview>))
function loadPreview(url: string, refresh = false) {
  if (refresh) previewCache.delete(url)
  const unavailable = (error: string): SitePreview => ({ url, title: '', description: '', images: [], prices: [], documents: [], fetchedAt: new Date().toISOString(), error })
  if (!previewCache.has(url))
    previewCache.set(
      url,
      STATIC_SITE
        ? loadSnapshot().then((s) => s[url] ?? unavailable('no saved snapshot of this site'))
        : fetch(`/api/preview?url=${encodeURIComponent(url)}${refresh ? '&refresh=1' : ''}`)
            .then((r) => r.json())
            .catch(() => unavailable('the local server is not running')),
    )
  return previewCache.get(url)!
}

function usePreview(url?: string) {
  const [data, setData] = useState<SitePreview | null>(null)
  const [nonce, setNonce] = useState(0)
  useEffect(() => {
    if (!url) return
    let live = true
    loadPreview(url, nonce > 0).then((d) => live && setData(d))
    return () => {
      live = false
    }
  }, [url, nonce])
  return { data, loading: !!url && !data, refresh: () => setNonce((n) => n + 1) }
}

function Photo({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [bad, setBad] = useState(false)
  if (!src || bad) return <div className={'photo placeholder ' + (className ?? '')}>❦</div>
  return <img className={'photo ' + (className ?? '')} src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />
}

/* ---------------- budget helpers ---------------- */

export function venueBudget(state: AppState) {
  // all-inclusive venues cover venue + catering/bar + rentals lines of the budget
  return budgetPlanned(state, 'venue') + budgetPlanned(state, 'catering') + budgetPlanned(state, 'rentals')
}

type Verdict = 'within' | 'stretch' | 'over' | 'unknown'
const VERDICT_LABEL: Record<Verdict, string> = { within: 'Within budget', stretch: 'Stretch (≤20% over)', over: 'Over budget', unknown: 'No published price' }

export function assess(v: VenueInfo, state: AppState) {
  const p = state.prefs
  const est = isPriced(v) ? venueEstimate(v, p.guests || 70) : null
  const target = venueBudget(state)
  const verdict: Verdict = !est ? 'unknown' : est.low <= target ? 'within' : est.low <= target * 1.2 ? 'stretch' : 'over'
  const warnings: string[] = []
  const lo = p.guestsMin || p.guests
  const hi = p.guestsMax || p.guests
  if (v.maxGuests && v.maxGuests < lo) warnings.push(`Holds max ${v.maxGuests} guests`)
  if (v.minGuests && v.minGuests > hi) warnings.push(`${v.minGuests}-guest minimum`)
  if (!v.allInclusive) warnings.push('Not all-inclusive: other costs extra')
  return { est, target, verdict, warnings, fits: !warnings.some((w) => /max|minimum/.test(w)) }
}

export function allVenues(state: AppState) {
  return [...VENUES, ...state.customVenues]
}

/** "$128", "$194–$209", or undefined when the venue publishes no price */
const ppText = (v: VenueInfo) => v.perPerson && `$${v.perPerson[0]}${v.perPerson[1] !== v.perPerson[0] ? `–$${v.perPerson[1]}` : ''}`

const fmtK = (n: number) => '$' + (n / 1000).toFixed(1) + 'k'

/* ---------------- star button ---------------- */

export function StarButton({ id, state, update }: { id: string; state: AppState; update: Update }) {
  const on = state.starredVenues.includes(id)
  return (
    <button
      className={'star' + (on ? ' on' : '')}
      title={on ? 'Remove from favourites' : 'Add to favourites'}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation()
        update((s) => ({ ...s, starredVenues: on ? s.starredVenues.filter((x) => x !== id) : [...s.starredVenues, id] }))
      }}
    >
      {on ? '★' : '☆'}
    </button>
  )
}

/* ---------------- card ---------------- */

function VenueCard({ v, state, update, open }: { v: VenueInfo; state: AppState; update: Update; open: () => void }) {
  const { data } = usePreview(v.website)
  const a = assess(v, state)
  return (
    <article className="vcard" onClick={open} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && open()}>
      <div className="vphoto">
        <Photo src={state.venueNotes[v.id]?.cover ?? data?.images[0]} alt={v.name} />
        <StarButton id={v.id} state={state} update={update} />
        <span className="vregion">{v.region}</span>
      </div>
      <div className="vbody">
        <h3>{v.name}</h3>
        <div className="muted small">{v.area}</div>
        <div className="vprice">
          {ppText(v) ? (
            <>
              <b>{ppText(v)}</b> <span className="muted small">per person{v.includesTaxService ? ' incl. tax & service' : ''}</span>
            </>
          ) : (
            <span className="muted">Ask the venue for a price</span>
          )}
        </div>
        {a.est && (
          <div className="small">
            ≈ {fmtK(a.est.low)}
            {a.est.high !== a.est.low && `–${fmtK(a.est.high)}`} all-in for {a.est.billed} guests
          </div>
        )}
        <div className="tags">
          <span className={'pill ' + a.verdict}>{VERDICT_LABEL[a.verdict]}</span>
          {a.warnings.map((w) => (
            <span key={w} className="pill warn">
              {w}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

/* ---------------- detail modal ---------------- */

const AVAIL: Availability[] = ['unknown', 'free', 'hold', 'taken']
const AVAIL_LABEL: Record<Availability, string> = { unknown: 'Not asked', free: 'Available', hold: 'On hold', taken: 'Taken' }

const fmtCand = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function VenueDetail({ v, state, update, onClose }: { v: VenueInfo; state: AppState; update: Update; onClose: () => void }) {
  const { data, loading, refresh } = usePreview(v.website)
  const a = assess(v, state)
  const p = state.prefs
  const note: VenueNote = state.venueNotes[v.id] ?? { availability: {}, note: '' }
  const [imgIdx, setImgIdx] = useState(0)
  const setNote = (ch: Partial<VenueNote>) => update((s) => ({ ...s, venueNotes: { ...s.venueNotes, [v.id]: { ...note, ...ch } } }))
  const dates = p.date ? [p.date] : p.candidateDates
  const inShortlist = state.vendors.some((x) => x.category === 'venue' && x.name.toLowerCase() === v.name.toLowerCase())
  const imgs = note.cover && data?.images.includes(note.cover) ? [note.cover, ...data.images.filter((x) => x !== note.cover)] : (data?.images ?? [])
  const counts = [p.guestsMin || p.guests, p.guests, p.guestsMax || p.guests].filter((n, i, arr) => n && arr.indexOf(n) === i)

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const addToShortlist = () =>
    update((s) => ({
      ...s,
      vendors: [
        ...s.vendors,
        {
          id: uid(),
          category: 'venue',
          name: v.name,
          contact: '',
          email: '',
          phone: '',
          website: v.website ?? '',
          region: v.region,
          status: 'idea',
          notes: `From venue browser. ${v.area}. ${ppText(v) ? `Listed at ${ppText(v)} pp.` : 'No published price.'}`,
        },
      ],
    }))

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={v.name}>
        <button className="icon close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <div className="gallery">
          {loading ? <div className="photo placeholder big">Loading photos from their website…</div> : <Photo src={imgs[imgIdx]} alt={v.name} className="big" />}
          {imgs.length > 1 && (
            <div className="thumbs">
              {imgs.map((src, i) => (
                <button key={src} className={'thumb' + (i === imgIdx ? ' on' : '')} onClick={() => setImgIdx(i)}>
                  <Photo src={src} alt="" />
                </button>
              ))}
            </div>
          )}
          <div className="row between wrap">
            {v.website && <small className="muted">Photos shown from {new URL(v.website).host}</small>}
            {imgs[imgIdx] && imgs[imgIdx] !== note.cover && (
              <button className="ghost" onClick={() => setNote({ cover: imgs[imgIdx] })}>
                Use as cover photo
              </button>
            )}
          </div>
        </div>

        <div className="row between wrap">
          <div>
            <h1>{v.name}</h1>
            <div className="muted">
              {v.area} · {v.types.join(' · ')}
            </div>
          </div>
          <div className="row gap">
            <StarButton id={v.id} state={state} update={update} />
            {v.website ? (
              <a className="button" href={data?.weddingPage ?? v.website} target="_blank" rel="noreferrer">
                {data?.weddingPage ? 'Their wedding page ↗' : 'Website ↗'}
              </a>
            ) : (
              <a className="button" href={`https://www.google.com/search?q=${encodeURIComponent(v.name + ' ' + v.area + ' weddings')}`} target="_blank" rel="noreferrer">
                Find website ↗
              </a>
            )}
            <button className="primary" disabled={inShortlist} onClick={addToShortlist}>
              {inShortlist ? 'In vendor shortlist ✓' : 'Add to shortlist to email'}
            </button>
          </div>
        </div>
        <p>{v.summary}</p>

        <div className="grid2 top">
          <section>
            <h3>Price at a glance</h3>
            <table className="table compact">
              <tbody>
                <tr>
                  <td>Per person (published)</td>
                  <td>
                    <b>{ppText(v) ?? 'Not published'}</b>
                    {ppText(v) && (v.includesTaxService ? ' incl. tax & service' : ' + service & HST')}
                  </td>
                </tr>
                {isPriced(v) && counts.map((g) => {
                  const e = venueEstimate(v, g)
                  return (
                    <tr key={g}>
                      <td>
                        Est. all-in, {g} guests{e.billed > g ? ` (billed for ${e.billed})` : ''}
                      </td>
                      <td>
                        {money(e.low, p.currency)}
                        {e.high !== e.low && ` – ${money(e.high, p.currency)}`}
                      </td>
                    </tr>
                  )
                })}
                <tr>
                  <td>Your venue + food + rentals budget</td>
                  <td>
                    {money(a.target, p.currency)} <span className={'pill ' + a.verdict}>{VERDICT_LABEL[a.verdict]}</span>
                  </td>
                </tr>
                {(v.minGuests || v.maxGuests) && (
                  <tr>
                    <td>Guest limits</td>
                    <td>
                      {v.minGuests ? `min ${v.minGuests}` : ''}
                      {v.minGuests && v.maxGuests ? ' · ' : ''}
                      {v.maxGuests ? `max ${v.maxGuests}` : ''}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <p className="muted small">
              {isPriced(v) && 'Estimates come from the full cost breakdown below (service charge, HST, 2027 increase and standard extras). '}
              {v.pricingNote}
            </p>
          </section>
          <section>
            <h3>Food & drink</h3>
            <ul className="small">
              {v.food.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <h3>Included</h3>
            <ul className="small">
              {v.included.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <h3>Check before booking</h3>
            <ul className="small">
              {[...a.warnings.filter((w) => !v.considerations.includes(w)), ...v.considerations].map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
        </div>

        {isPriced(v) && <CostBreakdown v={v} state={state} counts={counts} />}

        <section className="card soft">
          <h3>Availability & your notes</h3>
          {dates.length === 0 ? (
            <p className="muted small">Add candidate dates in Settings to track which ones this venue has open.</p>
          ) : (
            <div className="availgrid">
              {dates.map((d) => (
                <label key={d}>
                  {fmtCand(d)}
                  <select
                    className={'avail ' + (note.availability[d] ?? 'unknown')}
                    value={note.availability[d] ?? 'unknown'}
                    onChange={(e) => setNote({ availability: { ...note.availability, [d]: e.target.value as Availability } })}
                  >
                    {AVAIL.map((x) => (
                      <option key={x} value={x}>
                        {AVAIL_LABEL[x]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          <p className="muted small">Venues don't publish live calendars — use Outreach ("Venue — are these dates available?") and record their answers here.</p>
          <div className="grid2">
            <label>
              Their quote (total)
              <input type="number" value={note.quote ?? ''} onChange={(e) => setNote({ quote: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
            <label>
              Notes
              <textarea rows={2} value={note.note} onChange={(e) => setNote({ note: e.target.value })} placeholder="Tour impressions, contact name, deposit…" />
            </label>
          </div>
        </section>

        {v.website && (
          <section>
            <div className="row between">
              <h3>From their website {STATIC_SITE ? '(saved snapshot)' : '(live)'}</h3>
              {!STATIC_SITE && (
                <button className="ghost" onClick={refresh}>
                  Refresh
                </button>
              )}
            </div>
            {loading && <p className="muted small">Reading their site…</p>}
            {data?.error && <p className="muted small">Couldn't read the site ({data.error}). Open it directly instead.</p>}
            {data && !data.error && (
              <>
                {data.description.length > 25 && <p className="small">"{data.description}"</p>}
                {data.prices.length > 0 && (
                  <>
                    <b className="small">Prices mentioned on their site</b>
                    <ul className="small">
                      {data.prices.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </>
                )}
                {data.documents.length > 0 && (
                  <>
                    <b className="small">Packages & menus (PDF)</b>
                    <ul className="small">
                      {data.documents.map((d) => (
                        <li key={d.url}>
                          <a href={d.url} target="_blank" rel="noreferrer">
                            {d.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {!data.prices.length && !data.documents.length && <p className="muted small">No prices or package PDFs published on their main pages — ask for their package.</p>}
                <small className="muted">Read {new Date(data.fetchedAt).toLocaleDateString()}</small>
              </>
            )}
          </section>
        )}

        <section>
          <h3>Where the pricing comes from</h3>
          <p className="small">
            <span className={'pill ' + (v.confidence === 'venue-published' ? 'done' : 'later')}>
              {v.confidence === 'venue-published' ? 'Published by venue' : v.confidence === 'unpublished' ? 'No published price' : 'Entered by you'}
            </span>{' '}
            Checked Dec 2026 on the venue's own website. Prices change; confirm with the venue.
          </p>
          <ul className="small">
            {v.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          {v.custom && (
            <button
              className="ghost"
              onClick={() => {
                if (!confirm(`Remove ${v.name} from your venues?`)) return
                update((s) => ({ ...s, customVenues: s.customVenues.filter((x) => x.id !== v.id), starredVenues: s.starredVenues.filter((x) => x !== v.id) }))
                onClose()
              }}
            >
              Remove this venue
            </button>
          )}
        </section>
      </div>
    </div>
  )
}

/* ---------------- full cost breakdown ---------------- */

function CostBreakdown({ v, state, counts }: { v: PricedVenue; state: AppState; counts: number[] }) {
  const p = state.prefs
  const [g, setG] = useState(p.guests || 70)
  const b = costBreakdown(v, g)
  const target = venueBudget(state)
  return (
    <section>
      <div className="row between wrap">
        <h3>Full cost breakdown — October 2027</h3>
        {counts.length > 1 && (
          <div className="seg">
            {counts.map((n) => (
              <button key={n} className={g === n ? 'on' : ''} onClick={() => setG(n)}>
                {n} guests
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="tablewrap">
        <table className="table compact breakdown">
          <thead>
            <tr>
              <th>Item</th>
              <th className="r">Low</th>
              <th className="r">High</th>
              <th>How it's worked out</th>
            </tr>
          </thead>
          <tbody>
            {b.lines.map((l) => (
              <tr key={l.label} className={l.kind}>
                <td>{l.label}</td>
                <td className="r">{money(l.low, p.currency)}</td>
                <td className="r">{money(l.high, p.currency)}</td>
                <td className="muted small">
                  {l.kind === 'total'
                    ? `${money(b.perGuest[0], p.currency)}–${money(b.perGuest[1], p.currency)} per guest · budget ${money(target, p.currency)}`
                    : l.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {b.notes.length > 0 && (
        <ul className="small">
          {b.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
      <p className="muted small">
        Low = best case with everything that's unconfirmed turning out included; high = every unknown charged. Not included: ceremony/church, flowers, DJ, photographer,
        cake itself, décor beyond what the venue supplies. These sit in other budget lines.
      </p>
    </section>
  )
}

/** GTA (or any region) venues that fit the budget and guest count, side by side */
function CostComparison({ venues, state, openVenue }: { venues: VenueInfo[]; state: AppState; openVenue: (id: string) => void }) {
  const p = state.prefs
  const g = p.guests || 70
  const rows = venues
    .filter(isPriced)
    .map((v) => ({ v, a: assess(v, state), b: costBreakdown(v, g) }))
    .filter(({ a }) => a.verdict !== 'over' && a.fits)
    .sort((x, y) => x.b.low - y.b.low)
  const left = rows.length ? null : 'No venues in this region fit both the budget (incl. ≤20% stretch) and your guest range.'
  const wedding = weddingDate(p)
  const monthsOut = Math.round(daysBetween(new Date(), wedding) / 30.4)
  const cols: [string, (b: ReturnType<typeof costBreakdown>) => [number, number]][] = [
    ['Food / package', (b) => pick(b, 0)],
    ['Bar', (b) => pick(b, 1)],
    ['Late-night', (b) => pick(b, 2)],
    ['Room fee', (b) => pick(b, 3)],
    ['2027 increase', (b) => pick(b, 4)],
    ['Service', (b) => pick(b, 5)],
    ['Extras', (b) => sumLines(b.lines.filter((l) => STANDARD_EXTRAS.some((x) => x.label === l.label)))],
    ['HST', (b) => pick(b, b.lines.length - 2)],
  ]
  return (
    <section className="card">
      <h2>Full cost breakdown: venues that fit your budget and date</h2>
      <p className="muted small">
        {g} guests, October 2027 (~{monthsOut} months away). Budget for venue + food + bar + rentals: <b>{money(venueBudget(state), p.currency)}</b>. Low–high per line; tap a
        venue for the itemised version.
      </p>
      {monthsOut <= 12 && (
        <p className="small">
          <span className="pill now">Timeline</span> Your timeline says to book the venue 12 months out, so this is due now. October Saturdays go first — since you're open to Friday or
          Sunday, ask each venue for those rates too; they're usually lower.
        </p>
      )}
      {left ? (
        <p className="muted">{left}</p>
      ) : (
        <div className="tablewrap">
          <table className="table compact breakdown">
            <thead>
              <tr>
                <th>Venue</th>
                {cols.map(([h]) => (
                  <th key={h} className="r">
                    {h}
                  </th>
                ))}
                <th className="r">Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ v, a, b }) => (
                <tr key={v.id}>
                  <td>
                    <button className="linkish" onClick={() => openVenue(v.id)}>
                      <b>{v.name}</b>
                    </button>
                    <div className="muted small">{v.area.split('(')[0].trim()}</div>
                  </td>
                  {cols.map(([h, f]) => {
                    const [lo, hi] = f(b)
                    return (
                      <td key={h} className="r small">
                        {lo === 0 && hi === 0 ? <span className="muted">{h === 'Room fee' ? 'none listed' : 'incl.'}</span> : fmtRange(lo, hi)}
                      </td>
                    )
                  })}
                  <td className="r">
                    <b>{fmtRange(b.low, b.high)}</b>
                  </td>
                  <td>
                    <span className={'pill ' + a.verdict}>{VERDICT_LABEL[a.verdict]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 0 && (
        <p className="muted small">
          Left out as over budget or wrong size: {venues.filter((v) => isPriced(v) && !rows.some((r) => r.v.id === v.id)).map((v) => v.name).join(', ') || 'none'}.
        </p>
      )}
      {venues.some((v) => !isPriced(v)) && (
        <p className="muted small">No price on their own website: {venues.filter((v) => !isPriced(v)).map((v) => v.name).join(', ')}.</p>
      )}
    </section>
  )
}

const pick = (b: ReturnType<typeof costBreakdown>, i: number): [number, number] => [b.lines[i].low, b.lines[i].high]
const sumLines = (ls: { low: number; high: number }[]): [number, number] => [ls.reduce((s, l) => s + l.low, 0), ls.reduce((s, l) => s + l.high, 0)]
const fmtK0 = (n: number) => (Math.round(n / 100) === 0 ? '$0' : fmtK(n))
const fmtRange = (lo: number, hi: number) => (Math.round(lo / 100) === Math.round(hi / 100) ? fmtK0(lo) : `${fmtK0(lo)}–${fmtK0(hi)}`)

/* ---------------- add your own ---------------- */

function AddVenue({ state, update, done }: { state: AppState; update: Update; done: () => void }) {
  const regions = state.prefs.regions.length ? state.prefs.regions : ['Ottawa']
  const [f, setF] = useState({ name: '', website: '', region: regions[0], area: '', low: '', high: '', min: '', allIn: true })
  const save = () => {
    const v: VenueInfo = {
      id: 'custom-' + uid(),
      custom: true,
      name: f.name.trim(),
      website: f.website.trim() ? (f.website.startsWith('http') ? f.website.trim() : 'https://' + f.website.trim()) : undefined,
      region: f.region,
      area: f.area || f.region,
      types: [],
      perPerson: Number(f.low) > 0 ? [Number(f.low), Number(f.high || f.low)] : undefined,
      minGuests: f.min ? Number(f.min) : undefined,
      allInclusive: f.allIn,
      summary: 'Added by you.',
      included: [],
      food: [],
      considerations: ['Confirm pricing, minimums and what is included'],
      pricingNote: 'Entered by you.',
      confidence: 'estimate',
      sources: f.website ? [{ label: 'Website', url: f.website.startsWith('http') ? f.website : 'https://' + f.website }] : [],
    }
    update((s) => ({ ...s, customVenues: [...s.customVenues, v] }))
    done()
  }
  return (
    <section className="card">
      <h2>Add a venue</h2>
      <p className="muted small">Paste their website and the app pulls photos, prices and package PDFs from it.</p>
      <div className="grid3">
        <label>
          Name *<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </label>
        <label>
          Website<input value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} placeholder="https://…" />
        </label>
        <label>
          Region
          <select value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })}>
            {regions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label>
          Area / city<input value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} />
        </label>
        <label>
          $ per person (low)<input type="number" value={f.low} onChange={(e) => setF({ ...f, low: e.target.value })} />
        </label>
        <label>
          $ per person (high)<input type="number" value={f.high} onChange={(e) => setF({ ...f, high: e.target.value })} />
        </label>
        <label>
          Minimum guests<input type="number" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} />
        </label>
      </div>
      <label className="check">
        <input type="checkbox" checked={f.allIn} onChange={(e) => setF({ ...f, allIn: e.target.checked })} /> All-inclusive (food, bar, rentals)
      </label>
      <div className="row gap">
        <button className="primary" disabled={!f.name.trim()} onClick={save}>
          Add venue
        </button>
        <button className="ghost" onClick={done}>
          Cancel
        </button>
      </div>
    </section>
  )
}

/* ---------------- pages ---------------- */

type Sort = 'price' | 'name'

export function Venues({ state, update }: { state: AppState; update: Update }) {
  const p = state.prefs
  const [region, setRegion] = useState('all')
  const [withinOnly, setWithinOnly] = useState(false)
  const [fitsOnly, setFitsOnly] = useState(false)
  const [type, setType] = useState<VenueType | 'all'>('all')
  const [sort, setSort] = useState<Sort>('price')
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const venues = allVenues(state)
  const target = venueBudget(state)
  const perGuestAllIn = target / (p.guests || 70)

  const shown = useMemo(
    () =>
      venues
        .filter((v) => region === 'all' || v.region === region)
        .filter((v) => type === 'all' || v.types.includes(type))
        .map((v) => ({ v, a: assess(v, state) }))
        .filter(({ a }) => !withinOnly || a.verdict !== 'over')
        .filter(({ a }) => !fitsOnly || a.fits)
        .sort((x, y) => (sort === 'price' ? (x.a.est?.low ?? Infinity) - (y.a.est?.low ?? Infinity) || x.v.name.localeCompare(y.v.name) : x.v.name.localeCompare(y.v.name))),
    [venues, region, type, withinOnly, fitsOnly, sort, state],
  )
  const types = [...new Set(venues.flatMap((v) => v.types))]
  const open = venues.find((v) => v.id === openId)

  return (
    <div className="stack">
      <div className="row between wrap">
        <h1>Venues</h1>
        <button onClick={() => setAdding(true)}>+ Add a venue</button>
      </div>
      <p className="muted">
        Your venue + food + bar + rentals budget is <b>{money(target, p.currency)}</b> ≈ {money(perGuestAllIn, p.currency)} per guest all-in for {p.guests}{' '}
        guests, which is about <b>{money(perGuestAllIn / TAX_SERVICE_MULTIPLIER, p.currency)} per person</b> on a venue's price list before ~18% service
        and 13% HST. Tap a venue for photos, food, pricing and availability; ☆ to save it to Favourites.
      </p>

      {adding && <AddVenue state={state} update={update} done={() => setAdding(false)} />}

      <div className="filters">
        <div className="seg">
          {['all', ...new Set(venues.map((v) => v.region))].map((r) => (
            <button key={r} className={region === r ? 'on' : ''} onClick={() => setRegion(r)}>
              {r === 'all' ? 'All regions' : r}
            </button>
          ))}
        </div>
        <select value={type} onChange={(e) => setType(e.target.value as VenueType | 'all')} aria-label="Venue type">
          <option value="all">All types</option>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={withinOnly} onChange={(e) => setWithinOnly(e.target.checked)} /> Within budget or a stretch
        </label>
        <label className="check">
          <input type="checkbox" checked={fitsOnly} onChange={(e) => setFitsOnly(e.target.checked)} /> Fits {p.guestsMin && p.guestsMax ? `${p.guestsMin}–${p.guestsMax}` : p.guests} guests
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
          <option value="price">Lowest estimate first</option>
          <option value="name">Name</option>
        </select>
      </div>

      {region !== 'all' && <CostComparison venues={venues.filter((v) => v.region === region)} state={state} openVenue={setOpenId} />}
      {(region === 'all' || region === 'GTA') && <GiftBreakEven venues={venues} state={state} />}

      <div className="vgrid">
        {shown.map(({ v }) => (
          <VenueCard key={v.id} v={v} state={state} update={update} open={() => setOpenId(v.id)} />
        ))}
      </div>
      {shown.length === 0 && <p className="muted">No venues match these filters.</p>}
      {open && <VenueDetail v={open} state={state} update={update} onClose={() => setOpenId(null)} />}
    </div>
  )
}

export function Favourites({ state, update, goVenues }: { state: AppState; update: Update; goVenues: () => void }) {
  const p = state.prefs
  const [openId, setOpenId] = useState<string | null>(null)
  const venues = allVenues(state).filter((v) => state.starredVenues.includes(v.id))
  const dates = p.date ? [p.date] : p.candidateDates
  const open = venues.find((v) => v.id === openId)

  if (!venues.length)
    return (
      <div className="stack">
        <h1>Favourites</h1>
        <section className="card">
          <p>No favourites yet. Tap ☆ on any venue to save it here and compare side by side.</p>
          <button className="primary" onClick={goVenues}>
            Browse venues
          </button>
        </section>
      </div>
    )

  return (
    <div className="stack">
      <h1>Favourites</h1>
      <p className="muted">Your starred venues side by side. Record availability and quotes as replies come in.</p>
      <section className="card">
        <div className="tablewrap">
          <table className="table favs">
            <thead>
              <tr>
                <th>Venue</th>
                <th>Per person</th>
                <th>Est. all-in ({p.guests})</th>
                <th>Budget</th>
                {dates.map((d) => (
                  <th key={d}>{fmtCand(d)}</th>
                ))}
                <th>Their quote</th>
                <th>Notes</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {venues.map((v) => {
                const a = assess(v, state)
                const n = state.venueNotes[v.id]
                return (
                  <tr key={v.id}>
                    <td>
                      <button className="linkish favname" onClick={() => setOpenId(v.id)}>
                        <FavThumb v={v} state={state} />
                        <span>
                          <b>{v.name}</b>
                          <small className="muted">
                            {v.region} · {v.area}
                          </small>
                        </span>
                      </button>
                    </td>
                    <td>
                      {ppText(v) ?? <span className="muted">—</span>}
                    </td>
                    <td>
                      {a.est ? fmtRange(a.est.low, a.est.high) : <span className="muted">—</span>}
                    </td>
                    <td>
                      <span className={'pill ' + a.verdict}>{VERDICT_LABEL[a.verdict]}</span>
                      {a.warnings
                        .filter((w) => /max|minimum/.test(w))
                        .map((w) => (
                          <span key={w} className="pill warn">
                            {w}
                          </span>
                        ))}
                    </td>
                    {dates.map((d) => {
                      const av = n?.availability[d] ?? 'unknown'
                      return (
                        <td key={d}>
                          <span className={'avail-chip ' + av}>{AVAIL_LABEL[av]}</span>
                        </td>
                      )
                    })}
                    <td>{n?.quote ? money(n.quote, p.currency) : <span className="muted">—</span>}</td>
                    <td className="small">{n?.note || <span className="muted">—</span>}</td>
                    <td>
                      <StarButton id={v.id} state={state} update={update} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
      <div className="vgrid">
        {venues.map((v) => (
          <VenueCard key={v.id} v={v} state={state} update={update} open={() => setOpenId(v.id)} />
        ))}
      </div>
      {open && <VenueDetail v={open} state={state} update={update} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function FavThumb({ v, state }: { v: VenueInfo; state: AppState }) {
  const { data } = usePreview(v.website)
  return <Photo src={state.venueNotes[v.id]?.cover ?? data?.images[0]} alt="" className="mini" />
}
