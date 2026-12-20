import { useState } from 'react'
import { costBreakdown, isPriced, type PricedVenue, type VenueInfo } from '../data/venues'
import { money } from '../plan'
import type { AppState } from '../types'
import { assess } from './Venues'

/**
 * Toronto vs Ottawa: how much more in gifts a GTA wedding would need to bring in to cover its extra cost.
 *
 * Gift benchmarks (per guest, CAD):
 * - Ontario average ~$143 (Ebates Canada survey, 2016, via Global News); Canadians think ~$147 is right (2017 survey).
 * - Zola 2026 First Look Report: average gift $130, most guests $100–$150.
 * - Toronto-area planner (RBC Wealth Management): guests now commonly give $150–$200 per person; "cover your plate" is still expected in many GTA families.
 * These are rough. Your own families' habits matter far more, so every number here is editable.
 */

const SOURCES = [
  { label: 'Global News — Ontario avg $143 (2016)', url: 'https://globalnews.ca/news/2821710/manitobans-spend-less-on-wedding-gifts-compared-to-most-province-survey/amp/' },
  { label: 'Zola — avg gift $130 (2026)', url: 'https://www.zola.com/expert-advice/registry-gifts/wedding-gifts/how-much-to-spend-on-a-wedding-gift' },
  { label: 'RBC Wealth Mgmt — Toronto $150–$200 pp', url: 'https://rbcwealthmanagement.bynder.com/asset/8827cac4-0dad-4b85-9bc5-43105c21eb73/Weatherill_Wedding-costs-are-rising-Should-the-value-of-your-gift-go-up-also.pdf' },
]

interface Extra {
  label: string
  amount: number
}

const DEFAULT_EXTRAS: Extra[] = [
  { label: 'Your travel + 2 hotel nights for the wedding weekend', amount: 600 },
  { label: 'Planning trips from Ottawa (tour, tasting, church meeting: ~3 × $150)', amount: 450 },
  { label: 'Toronto premium on other vendors (photo, DJ, florist…)', amount: 0 },
]

const mid = (b: { low: number; high: number }) => (b.low + b.high) / 2

function pickDefault(venues: PricedVenue[], state: AppState) {
  // like-for-like: prefer the cheapest all-inclusive venue that fits budget and guest count
  const scored = venues.map((v) => ({ v, a: assess(v, state) })).sort((x, y) => x.a.est!.low - y.a.est!.low)
  const ok = scored.filter((x) => x.a.fits && x.a.verdict !== 'over')
  return (ok.find((x) => x.v.allInclusive) ?? ok[0] ?? scored[0])?.v.id ?? ''
}

export function GiftBreakEven({ venues, state }: { venues: VenueInfo[]; state: AppState }) {
  const p = state.prefs
  const cur = p.currency
  const ott = venues.filter(isPriced).filter((v) => v.region === 'Ottawa')
  const gta = venues.filter(isPriced).filter((v) => v.region === 'GTA')
  const [ottId, setOttId] = useState(() => pickDefault(ott, state))
  const [gtaId, setGtaId] = useState(() => pickDefault(gta, state))
  const [ottGuests, setOttGuests] = useState(p.guests || 70)
  const [gtaGuests, setGtaGuests] = useState(p.guests || 70)
  const [ottGift, setOttGift] = useState(140)
  const [gtaGift, setGtaGift] = useState(175)
  const [extras, setExtras] = useState<Extra[]>(DEFAULT_EXTRAS)

  const ov = ott.find((v) => v.id === ottId)
  const gv = gta.find((v) => v.id === gtaId)
  if (!ov || !gv) return null

  const ob = costBreakdown(ov, ottGuests)
  const gb = costBreakdown(gv, gtaGuests)
  const otherExtra = extras.reduce((s, e) => s + (e.amount || 0), 0)
  const scen = (pickB: (b: typeof ob) => number) => {
    const extraCost = pickB(gb) - pickB(ob) + otherExtra
    const ottGifts = ottGift * ottGuests
    const gtaGifts = gtaGift * gtaGuests
    return {
      extraCost,
      breakEvenGift: (ottGifts + extraCost) / gtaGuests,
      extraPerGuest: extraCost / gtaGuests,
      giftDiff: gtaGifts - ottGifts,
      net: gtaGifts - ottGifts - extraCost,
    }
  }
  const rows = [
    { label: 'Best case (both low)', s: scen((b) => b.low) },
    { label: 'Middle', s: scen(mid) },
    { label: 'Worst case (both high)', s: scen((b) => b.high) },
  ]
  const m = rows[1].s
  const sens = [100, 125, 150, 175, 200, 225, 250]

  const num = (val: number, set: (n: number) => void, step = 5) => (
    <input className="num" type="number" step={step} value={val} onChange={(e) => set(Number(e.target.value) || 0)} />
  )

  return (
    <section className="card">
      <h2>Toronto vs Ottawa: gifts needed to cover the difference</h2>
      <p className="muted small">Only venues that publish a price on their own website can be compared.</p>
      <p className="muted small">
        Same date, same kind of reception. Compares the full venue breakdowns plus the extra costs of planning a wedding 4.5 hours from home, then works out how much more your
        guests would have to give in Toronto for it to cost you the same.
      </p>

      <div className="grid2 top">
        <div className="stack">
          <h3>Ottawa</h3>
          <label>
            Venue
            <select value={ottId} onChange={(e) => setOttId(e.target.value)}>
              {ott.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <div className="row gap wrap">
            <label>Guests {num(ottGuests, setOttGuests, 1)}</label>
            <label>Avg gift per guest {num(ottGift, setOttGift)}</label>
          </div>
          <small className="muted">
            Venue all-in: {money(ob.low, cur)} – {money(ob.high, cur)}
          </small>
        </div>
        <div className="stack">
          <h3>Toronto / GTA</h3>
          <label>
            Venue
            <select value={gtaId} onChange={(e) => setGtaId(e.target.value)}>
              {gta.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <div className="row gap wrap">
            <label>Guests {num(gtaGuests, setGtaGuests, 1)}</label>
            <label>Avg gift per guest {num(gtaGift, setGtaGift)}</label>
          </div>
          <small className="muted">
            Venue all-in: {money(gb.low, cur)} – {money(gb.high, cur)}
          </small>
        </div>
      </div>

      <h3>Other costs of a Toronto wedding (you live in Ottawa)</h3>
      <table className="table compact">
        <tbody>
          {extras.map((e, i) => (
            <tr key={i}>
              <td>{e.label}</td>
              <td className="r">{num(e.amount, (n) => setExtras(extras.map((x, j) => (j === i ? { ...x, amount: n } : x))), 50)}</td>
            </tr>
          ))}
          <tr className="total">
            <td>
              <b>Other extra costs</b>
            </td>
            <td className="r">
              <b>{money(otherExtra, cur)}</b>
            </td>
          </tr>
        </tbody>
      </table>
      <p className="muted small">
        Guest travel is left out because your guests pay it, not you. If you'd cover a shuttle or hotel block for Ottawa family, add it to the vendor premium line.
      </p>

      <div className="callout">
        <p>
          {m.extraCost > 0 ? (
            <>
              Toronto costs you about <b>{money(m.extraCost, cur)}</b> more. To break even, Toronto guests need to give an average of <b>{money(m.breakEvenGift, cur)}</b> each (vs.{' '}
              {money(ottGift, cur)} in Ottawa)
              {ottGuests === gtaGuests && (
                <>
                  , i.e. <b>{money(m.extraPerGuest, cur)} more per guest</b>
                </>
              )}
              .{' '}
            </>
          ) : (
            <>
              With these two venues, Toronto costs you about <b>{money(-m.extraCost, cur)}</b> less, so you don't need extra gifts to cover it.{' '}
            </>
          )}
          At your assumption of {money(gtaGift, cur)}, Toronto comes out{' '}
          <b className={m.net >= 0 ? 'good' : 'bad'}>
            {m.net >= 0 ? 'ahead' : 'behind'} by {money(Math.abs(m.net), cur)}
          </b>
          .
        </p>
      </div>

      <div className="tablewrap">
        <table className="table compact breakdown">
          <thead>
            <tr>
              <th>Scenario</th>
              <th className="r">Extra cost of Toronto</th>
              <th className="r">Extra gifts needed per guest</th>
              <th className="r">Break-even avg gift</th>
              <th className="r">Gift difference (your assumptions)</th>
              <th className="r">Net for Toronto</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, s }) => (
              <tr key={label}>
                <td>{label}</td>
                <td className="r">{money(s.extraCost, cur)}</td>
                <td className="r">{money(s.extraPerGuest, cur)}</td>
                <td className="r">{money(s.breakEvenGift, cur)}</td>
                <td className="r">{money(s.giftDiff, cur)}</td>
                <td className={'r ' + (s.net >= 0 ? 'good' : 'bad')}>
                  {s.net >= 0 ? '+' : '−'}
                  {money(Math.abs(s.net), cur)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>If Toronto guests give…</h3>
      <div className="tablewrap">
        <table className="table compact">
          <thead>
            <tr>
              <th>Avg gift in Toronto</th>
              {sens.map((g) => (
                <th key={g} className="r">
                  {money(g, cur)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Net vs Ottawa (middle)</td>
              {sens.map((g) => {
                const net = g * gtaGuests - ottGift * ottGuests - m.extraCost
                return (
                  <td key={g} className={'r ' + (net >= 0 ? 'good' : 'bad')}>
                    {net >= 0 ? '+' : '−'}
                    {money(Math.abs(net), cur)}
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="muted small">
        Default gifts: Ottawa $140 (Ontario average ~$143; Zola 2026 national average $130) and Toronto $175 (a Toronto planner reports $150–$200 per person is now common, and
        "cover your plate" is still expected in many GTA families). Gifts are often given per couple or household, so divide a household gift by the number of guests it covers.
        Benchmarks:{' '}
        {SOURCES.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          </span>
        ))}
      </p>
    </section>
  )
}
