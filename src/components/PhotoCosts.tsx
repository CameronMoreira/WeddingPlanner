import { Fragment, useState } from 'react'
import { DEFAULT_WANTS, PHOTOGRAPHERS, PHOTO_BENCHMARKS, photoBreakdown, type PhotoWants } from '../data/photographers'
import { budgetPlanned, money } from '../plan'
import { uid } from '../store'
import type { AppState } from '../types'
import type { Update } from '../App'

const LS_KEY = 'photo-wants'
function loadWants(): PhotoWants {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return { ...DEFAULT_WANTS, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_WANTS
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function PhotoCosts({ state, update }: { state: AppState; update: Update }) {
  const cur = state.prefs.currency
  const [w, setWRaw] = useState<PhotoWants>(loadWants)
  const [openId, setOpenId] = useState<string | null>(null)
  const setW = (ch: Partial<PhotoWants>) => {
    const next = { ...w, ...ch }
    setWRaw(next)
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }
  const budget = budgetPlanned(state, 'photo')
  const rows = PHOTOGRAPHERS.map((p) => ({ p, b: photoBreakdown(p, w) }))
  const regions = [...new Set(PHOTOGRAPHERS.map((p) => p.region))]
  const summary = regions.map((region) => {
    const rs = rows.filter((x) => x.p.region === region)
    return {
      region,
      low: Math.min(...rs.map((x) => x.b.low)),
      high: Math.max(...rs.map((x) => x.b.high)),
      mid: avg(rs.map((x) => (x.b.low + x.b.high) / 2)),
      n: rs.length,
    }
  })
  const ott = summary.find((x) => x.region === 'Ottawa')
  const gta = summary.find((x) => x.region === 'GTA')
  const rng = (l: { low: number; high: number }) => (l.low === l.high ? money(l.low, cur) : `${money(l.low, cur)}–${money(l.high, cur)}`)
  const inShortlist = (name: string) => state.vendors.some((v) => v.category === 'photo' && v.name.toLowerCase() === name.toLowerCase())
  const check = (k: 'second' | 'engagement' | 'album', label: string) => (
    <label className="check">
      <input type="checkbox" checked={w[k]} onChange={(e) => setW({ [k]: e.target.checked })} /> {label}
    </label>
  )

  return (
    <section className="card">
      <h2>Cost analysis: Ottawa vs GTA</h2>
      <p className="muted small">
        The same coverage priced from each photographer's own published packages: whichever of their packages is cheapest once the extras you want are added, plus 13% HST. Tap a
        photographer for the itemised breakdown.
      </p>

      <div className="filters">
        <label>
          Hours of coverage
          <select value={w.hours} onChange={(e) => setW({ hours: Number(e.target.value) })}>
            {[4, 5, 6, 7, 8, 9, 10].map((h) => (
              <option key={h} value={h}>
                {h} hours
              </option>
            ))}
          </select>
        </label>
        {check('second', 'Second photographer')}
        {check('engagement', 'Engagement session')}
        {check('album', 'Printed album')}
      </div>

      {ott && gta && (
        <div className="callout">
          <p>
            For {w.hours} hours{w.second ? ' with two photographers' : ''}
            {w.engagement ? ', an engagement session' : ''}
            {w.album ? ' and an album' : ''}, the average is about <b>{money(ott.mid, cur)}</b> in Ottawa vs <b>{money(gta.mid, cur)}</b> in the GTA, so the GTA costs{' '}
            <b className={gta.mid > ott.mid ? 'bad' : 'good'}>
              {money(Math.abs(gta.mid - ott.mid), cur)} {gta.mid > ott.mid ? 'more' : 'less'}
            </b>
            . Prices overlap a lot: the spread between photographers in the same city is far bigger than the gap between cities. Your photography budget is {money(budget, cur)}.
          </p>
        </div>
      )}

      <div className="tablewrap">
        <table className="table compact breakdown">
          <thead>
            <tr>
              <th>Region</th>
              <th className="r">Cheapest</th>
              <th className="r">Most expensive</th>
              <th className="r">Average</th>
              <th className="r">Photographers</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((x) => (
              <tr key={x.region}>
                <td>
                  <b>{x.region}</b>
                </td>
                <td className="r">{money(x.low, cur)}</td>
                <td className="r">{money(x.high, cur)}</td>
                <td className="r">{money(x.mid, cur)}</td>
                <td className="r">{x.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>By photographer</h3>
      <div className="tablewrap">
        <table className="table compact breakdown">
          <thead>
            <tr>
              <th>Photographer</th>
              <th>Best-fit package</th>
              <th className="r">Add-ons</th>
              <th className="r">Total incl. HST</th>
              <th>Budget</th>
            </tr>
          </thead>
          <tbody>
            {rows
              .sort((x, y) => (x.p.region === y.p.region ? x.b.low - y.b.low : x.p.region.localeCompare(y.p.region)))
              .map(({ p, b }) => {
                const items = b.lines.filter((l) => l.kind === 'item')
                const addOns = { low: items.slice(1).reduce((s, l) => s + l.low, 0), high: items.slice(1).reduce((s, l) => s + l.high, 0) }
                const verdict = b.low <= budget ? 'within' : b.low <= budget * 1.2 ? 'stretch' : 'over'
                const open = openId === p.id
                return (
                  <Fragment key={p.id}>
                    <tr>
                      <td>
                        <button className="linkish" onClick={() => setOpenId(open ? null : p.id)} aria-expanded={open}>
                          <b>{p.name}</b> {open ? '▾' : '▸'}
                        </button>
                        <div className="muted small">
                          {p.region} · {p.area}
                        </div>
                      </td>
                      <td className="small">
                        {b.pkg.name}
                        <div className="muted">{rng({ low: b.pkg.price[0], high: b.pkg.price[1] })}</div>
                      </td>
                      <td className="r small">
                        {addOns.high === 0 ? <span className="muted">—</span> : rng(addOns)}
                        {b.estimated && <div className="muted">partly estimated</div>}
                      </td>
                      <td className="r">
                        <b>{rng(b)}</b>
                      </td>
                      <td>
                        <span className={'pill ' + verdict}>{verdict === 'within' ? 'Within' : verdict === 'stretch' ? 'Stretch' : 'Over'}</span>
                      </td>
                    </tr>
                    {open && (
                      <tr>
                        <td colSpan={5}>
                          <table className="table compact breakdown">
                            <tbody>
                              {b.lines.map((l) => (
                                <tr key={l.label} className={l.kind}>
                                  <td>{l.label}</td>
                                  <td className="r">{rng(l)}</td>
                                  <td className="muted small">{l.note}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <p className="small">
                            <b>All their packages:</b>{' '}
                            {p.packages.map((k) => `${k.name} ${rng({ low: k.price[0], high: k.price[1] })}`).join(' · ')}
                          </p>
                          <ul className="small">
                            <li>Price list: {p.priceYear}</li>
                            {p.notes.map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                          <div className="row gap wrap">
                            {p.sources.map((x) => (
                              <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
                                {x.label} ↗
                              </a>
                            ))}
                            <button
                              className="ghost"
                              disabled={inShortlist(p.name)}
                              onClick={() =>
                                update((st) => ({
                                  ...st,
                                  vendors: [
                                    ...st.vendors,
                                    {
                                      id: uid(),
                                      category: 'photo',
                                      name: p.name,
                                      contact: '',
                                      email: '',
                                      phone: '',
                                      website: p.website,
                                      region: p.region,
                                      status: 'idea',
                                      notes: `From photographer cost analysis. ${b.pkg.name}; est. ${rng(b)} incl. HST.`,
                                    },
                                  ],
                                }))
                              }
                            >
                              {inShortlist(p.name) ? 'In shortlist ✓' : 'Add to shortlist'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Researched Dec 2026 from each photographer's own pricing page. Add-ons a photographer offers without a published price are estimated and marked. Market guides:{' '}
        {PHOTO_BENCHMARKS.map((x, i) => (
          <span key={x.url}>
            {i > 0 && ' · '}
            <a href={x.url} target="_blank" rel="noreferrer">
              {x.label}
            </a>
          </span>
        ))}
        .
      </p>
    </section>
  )
}
