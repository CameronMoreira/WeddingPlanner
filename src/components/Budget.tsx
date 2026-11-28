import { CATEGORIES, type CategoryId } from '../data/knowledge'
import { budgetCommitted, budgetPlanned, money } from '../plan'
import type { AppState } from '../types'
import type { Update } from '../App'

export function Budget({ state, update }: { state: AppState; update: Update }) {
  const p = state.prefs
  const cats = CATEGORIES.filter((c) => !(c.id === 'ceremony' && p.sameVenue))
  const totalPlanned = cats.reduce((s, c) => s + budgetPlanned(state, c.id), 0)
  const totalCommitted = cats.reduce((s, c) => s + budgetCommitted(state, c.id), 0)
  const setLine = (id: CategoryId, k: 'planned' | 'actual', v: string) =>
    update((s) => ({ ...s, budget: { ...s.budget, [id]: { ...s.budget[id], [k]: v === '' ? undefined : Number(v) } } }))
  const reset = () => {
    if (confirm('Reset all planned amounts to the suggested split?'))
      update((s) => ({ ...s, budget: Object.fromEntries(Object.entries(s.budget).map(([k, v]) => [k, { actual: v?.actual }])) }))
  }
  const diff = p.budget - totalPlanned

  return (
    <div className="stack">
      <div className="row between wrap">
        <h1>Budget</h1>
        <button className="ghost" onClick={reset}>
          Reset to suggested split
        </button>
      </div>
      <p className="muted">
        Default split is based on The Knot's 2026 Real Weddings Study (venue + rentals ≈ 29%, catering/cake/bar ≈ 24%, photo/video ≈ 10%,
        flowers/decor ≈ 9%, music 6%, attire 6%) plus a 5% contingency. Your top priorities are marked — consider moving money toward them.
        "Committed" fills in automatically from booked vendors' quotes, or type your own.
      </p>

      <div className="stats">
        <div className="stat">
          <span>Total budget</span>
          <b>{money(p.budget, p.currency)}</b>
        </div>
        <div className="stat">
          <span>Planned</span>
          <b className={diff < 0 ? 'bad' : ''}>{money(totalPlanned, p.currency)}</b>
          <small className={diff < 0 ? 'bad' : 'muted'}>{diff < 0 ? `${money(-diff, p.currency)} over` : `${money(diff, p.currency)} unallocated`}</small>
        </div>
        <div className="stat">
          <span>Committed</span>
          <b>{money(totalCommitted, p.currency)}</b>
          <div className="bar">
            <i style={{ width: `${Math.min(100, (totalCommitted / (p.budget || 1)) * 100)}%` }} />
          </div>
        </div>
      </div>

      <section className="card">
        <div className="tablewrap">
          <table className="table budget">
            <thead>
              <tr>
                <th>Category</th>
                <th>Planned</th>
                <th>Committed</th>
                <th>Remaining</th>
                <th style={{ width: '30%' }} />
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => {
                const planned = budgetPlanned(state, c.id)
                const committed = budgetCommitted(state, c.id)
                const over = committed > planned
                return (
                  <tr key={c.id}>
                    <td>
                      {c.icon} {c.name}
                      {p.priorities.includes(c.id) && <span className="pill gold">priority</span>}
                    </td>
                    <td>
                      <input type="number" className="num" value={state.budget[c.id]?.planned ?? planned} onChange={(e) => setLine(c.id, 'planned', e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="num" placeholder={String(committed)} value={state.budget[c.id]?.actual ?? ''} onChange={(e) => setLine(c.id, 'actual', e.target.value)} />
                    </td>
                    <td className={over ? 'bad' : ''}>{money(planned - committed, p.currency)}</td>
                    <td>
                      <div className="bar">
                        <i className={over ? 'over' : ''} style={{ width: `${Math.min(100, planned ? (committed / planned) * 100 : 0)}%` }} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
