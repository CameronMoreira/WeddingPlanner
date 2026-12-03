import { Fragment, useState } from 'react'
import { BEAUTY_BENCHMARK, DEFAULT_PARTY, STYLISTS, beautyBreakdown, type Party } from '../data/beauty'
import { budgetPlanned, money } from '../plan'
import { uid } from '../store'
import type { AppState } from '../types'
import type { Update } from '../App'

const LS_KEY = 'beauty-party'
function loadParty(): Party {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return { ...DEFAULT_PARTY, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_PARTY
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function BeautyCosts({ state, update }: { state: AppState; update: Update }) {
  const cur = state.prefs.currency
  const [party, setPartyRaw] = useState<Party>(loadParty)
  const [openId, setOpenId] = useState<string | null>(null)
  const setParty = (ch: Partial<Party>) => {
    const next = { ...party, ...ch }
    setPartyRaw(next)
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }
  const budget = budgetPlanned(state, 'beauty')
  const rows = STYLISTS.map((s) => ({ s, b: beautyBreakdown(s, party) }))
  const regions = [...new Set(STYLISTS.map((s) => s.region))]
  const summary = regions.map((r) => {
    const rs = rows.filter((x) => x.s.region === r)
    return {
      region: r,
      low: Math.min(...rs.map((x) => x.b.low)),
      high: Math.max(...rs.map((x) => x.b.high)),
      mid: avg(rs.map((x) => (x.b.low + x.b.high) / 2)),
      partyEach: avg(rs.map((x) => (x.b.partyEach[0] + x.b.partyEach[1]) / 2)),
    }
  })
  const ott = summary.find((x) => x.region === 'Ottawa')
  const gta = summary.find((x) => x.region === 'GTA')
  const partyN = party.both + party.hairOnly + party.makeupOnly
  const inShortlist = (name: string) => state.vendors.some((v) => v.category === 'beauty' && v.name.toLowerCase() === name.toLowerCase())

  const num = (k: 'both' | 'hairOnly' | 'makeupOnly' | 'tipPct', label: string) => (
    <label>
      {label}
      <input className="num" type="number" min={0} value={party[k]} onChange={(e) => setParty({ [k]: Math.max(0, Number(e.target.value) || 0) })} />
    </label>
  )
  const check = (k: 'brideHair' | 'brideMakeup' | 'trial' | 'payForParty' | 'earlyStart', label: string) => (
    <label className="check">
      <input type="checkbox" checked={party[k]} onChange={(e) => setParty({ [k]: e.target.checked })} /> {label}
    </label>
  )

  return (
    <section className="card">
      <h2>Cost analysis: Ottawa vs GTA</h2>
      <p className="muted small">
        Worked out from each artist's own published rate card for the services below, including trial, travel, minimums, 13% HST and tip. Tap an artist for the itemised breakdown.
      </p>

      <div className="filters">
        {check('brideHair', 'Bride hair')}
        {check('brideMakeup', 'Bride makeup')}
        {check('trial', 'Trial')}
        {num('both', 'Party: hair & makeup')}
        {num('hairOnly', 'Hair only')}
        {num('makeupOnly', 'Makeup only')}
        {num('tipPct', 'Tip %')}
        {check('payForParty', 'We pay for the party')}
        {check('earlyStart', 'Early start (before 7–8 a.m.)')}
      </div>

      {ott && gta && (
        <div className="callout">
          <p>
            For {party.brideHair && party.brideMakeup ? 'bride hair & makeup' : 'the bride'}
            {party.trial ? ' with a trial' : ''}
            {party.payForParty && partyN ? ` and ${partyN} in the bridal party` : ''}, you'd pay about <b>{money(ott.mid, cur)}</b> in Ottawa vs <b>{money(gta.mid, cur)}</b> in the GTA
            (average of the artists below) — the GTA costs <b className={gta.mid > ott.mid ? 'bad' : 'good'}>{money(Math.abs(gta.mid - ott.mid), cur)} {gta.mid > ott.mid ? 'more' : 'less'}</b>.
            Your hair & makeup budget is {money(budget, cur)}.
            {!party.payForParty && partyN > 0 && (
              <>
                {' '}
                Each bridal-party member paying their own would spend about {money(ott.partyEach, cur)} in Ottawa vs {money(gta.partyEach, cur)} in the GTA (incl. tax).
              </>
            )}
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
              <th className="r">Median bride makeup*</th>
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
                <td className="r">{BEAUTY_BENCHMARK.medians[x.region] ? money(BEAUTY_BENCHMARK.medians[x.region], cur) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>By artist</h3>
      <div className="tablewrap">
        <table className="table compact breakdown">
          <thead>
            <tr>
              <th>Artist</th>
              <th className="r">Bride</th>
              <th className="r">Trial</th>
              <th className="r">Party (each)</th>
              <th className="r">Travel</th>
              <th className="r">You pay</th>
              <th>Budget</th>
            </tr>
          </thead>
          <tbody>
            {rows
              .sort((x, y) => (x.s.region === y.s.region ? x.b.low - y.b.low : x.s.region.localeCompare(y.s.region)))
              .map(({ s, b }) => {
                const line = (pre: string) => b.lines.find((l) => l.label.startsWith(pre))
                const bride = line('Bride')
                const trial = line('Trial')
                const travel = line('Travel')
                const rng = (l?: { low: number; high: number }) => (!l ? '—' : l.low === l.high ? money(l.low, cur) : `${money(l.low, cur)}–${money(l.high, cur)}`)
                const verdict = b.low <= budget ? 'within' : b.low <= budget * 1.2 ? 'stretch' : 'over'
                const open = openId === s.id
                return (
                  <Fragment key={s.id}>
                    <tr>
                      <td>
                        <button className="linkish" onClick={() => setOpenId(open ? null : s.id)} aria-expanded={open}>
                          <b>{s.name}</b> {open ? '▾' : '▸'}
                        </button>
                        <div className="muted small">
                          {s.region} · {s.area}
                          {s.stale && <span className="pill warn">Older rate card</span>}
                        </div>
                      </td>
                      <td className="r small">{rng(bride)}</td>
                      <td className="r small">{trial && trial.high === 0 ? <span className="muted">incl.</span> : rng(trial)}</td>
                      <td className="r small">{partyN ? `${money(b.partyEach[0], cur)}${b.partyEach[1] !== b.partyEach[0] ? `–${money(b.partyEach[1], cur)}` : ''}` : '—'}</td>
                      <td className="r small">{rng(travel)}</td>
                      <td className="r">
                        <b>{rng(b)}</b>
                      </td>
                      <td>
                        <span className={'pill ' + verdict}>{verdict === 'within' ? 'Within' : verdict === 'stretch' ? 'Stretch' : 'Over'}</span>
                      </td>
                    </tr>
                    {open && (
                      <tr>
                        <td colSpan={7}>
                          <table className="table compact breakdown">
                            <tbody>
                              {b.lines.map((l) => (
                                <tr key={l.label} className={l.kind + (l.kind === 'party' && !party.payForParty ? ' muted' : '')}>
                                  <td>{l.label}</td>
                                  <td className="r">{rng(l)}</td>
                                  <td className="muted small">
                                    {l.note}
                                    {l.kind === 'party' && !party.payForParty ? ' · paid by them, not in your total' : ''}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <ul className="small">
                            {s.notes.map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                          <div className="row gap wrap">
                            {s.sources.map((x) => (
                              <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
                                {x.label} ↗
                              </a>
                            ))}
                            <button
                              className="ghost"
                              disabled={inShortlist(s.name)}
                              onClick={() =>
                                update((st) => ({
                                  ...st,
                                  vendors: [
                                    ...st.vendors,
                                    {
                                      id: uid(),
                                      category: 'beauty',
                                      name: s.name,
                                      contact: '',
                                      email: '',
                                      phone: '',
                                      website: s.website,
                                      region: s.region,
                                      status: 'idea',
                                      notes: `From hair & makeup cost analysis. Est. ${rng(b)} for your party.`,
                                    },
                                  ],
                                }))
                              }
                            >
                              {inShortlist(s.name) ? 'In shortlist ✓' : 'Add to shortlist'}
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
        Rates researched Dec 2026 from each artist's site; two Ottawa rate cards are dated for 2024, so 2027 prices will likely be higher. Low = best case (e.g. their team rather than
        the lead artist, no travel fee); high = every listed fee applies. *{' '}
        <a href={BEAUTY_BENCHMARK.url} target="_blank" rel="noreferrer">
          {BEAUTY_BENCHMARK.label}
        </a>
        .
      </p>
    </section>
  )
}
