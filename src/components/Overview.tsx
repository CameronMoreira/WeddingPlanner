import { CATEGORY_BY_ID } from '../data/knowledge'
import { guestText, budgetCommitted, categoryPlans, dateText, daysBetween, fmtDate, money, recommendations, tasks, today, weddingDate, type Urgency } from '../plan'
import type { AppState } from '../types'
import type { Tab } from '../App'

export const URGENCY_LABEL: Record<Urgency, string> = {
  overdue: 'Behind — book ASAP',
  now: 'Book now',
  soon: 'Coming up',
  later: 'Later',
  done: 'Booked',
}

export function Overview({ state, go }: { state: AppState; go: (t: Tab) => void }) {
  const p = state.prefs
  const w = weddingDate(p)
  const days = daysBetween(today(), w)
  const plans = categoryPlans(state)
  const ts = tasks(state)
  const done = ts.filter((t) => t.done).length
  const committed = plans.reduce((s, c) => s + budgetCommitted(state, c.id), 0)
  const recs = recommendations(state)
  const hot = plans.filter((c) => c.urgency === 'overdue' || c.urgency === 'now')
  const nextTasks = ts.filter((t) => !t.done).slice(0, 6)

  return (
    <div className="stack">
      <div className="hero">
        <div className="eyebrow">{[p.partner1, p.partner2].filter(Boolean).join(' & ') || 'Your wedding'}</div>
        <h1>{days > 0 ? `${days} days to go` : 'Congratulations!'}</h1>
        <p>
          {dateText(p)}
          {p.regions.length ? ` · ${p.regions.join(' or ')}` : p.location ? ` · ${p.location}` : ''} · {guestText(p)} guests · {money(p.budget, p.currency)}
          {!p.date && (
            <span className="pill warn">
              date not set — planning against {p.candidateDates.length ? 'your earliest candidate date' : 'Oct 1, 2027'}
            </span>
          )}
        </p>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Vendors booked</span>
          <b>
            {plans.filter((c) => c.booked).length}/{plans.length}
          </b>
        </div>
        <div className="stat">
          <span>Checklist</span>
          <b>
            {done}/{ts.length}
          </b>
          <div className="bar">
            <i style={{ width: `${(done / ts.length) * 100}%` }} />
          </div>
        </div>
        <div className="stat">
          <span>Budget committed</span>
          <b>{money(committed, p.currency)}</b>
          <div className="bar">
            <i style={{ width: `${Math.min(100, (committed / (p.budget || 1)) * 100)}%` }} />
          </div>
        </div>
        <div className="stat">
          <span>Emails sent</span>
          <b>{state.emailLog.length}</b>
        </div>
      </div>

      <section className="card">
        <div className="row between">
          <h2>Book these first</h2>
          <button className="ghost" onClick={() => go('outreach')}>
            Email vendors →
          </button>
        </div>
        {hot.length === 0 ? (
          <p className="muted">Nothing urgent right now. 🎉</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Ideal booking window</th>
                <th>Status</th>
                <th>Your progress</th>
              </tr>
            </thead>
            <tbody>
              {hot.map((c) => {
                const cat = CATEGORY_BY_ID[c.id]
                return (
                  <tr key={c.id}>
                    <td>
                      {cat.icon} {cat.name}
                      {p.priorities.includes(c.id) && <span className="pill gold">priority</span>}
                    </td>
                    <td>
                      {fmtDate(c.idealStart)} – {fmtDate(c.deadline)}
                    </td>
                    <td>
                      <span className={'pill ' + c.urgency}>{URGENCY_LABEL[c.urgency]}</span>
                    </td>
                    <td className="muted">
                      {c.vendorCount === 0 ? 'No vendors shortlisted' : `${c.vendorCount} shortlisted · ${c.contactedCount} contacted`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>

      <div className="grid2 top">
        <section className="card">
          <div className="row between">
            <h2>Next tasks</h2>
            <button className="ghost" onClick={() => go('timeline')}>
              Full timeline →
            </button>
          </div>
          <ul className="tasklist">
            {nextTasks.map((t) => (
              <li key={t.id} className={t.overdue ? 'overdue' : ''}>
                <span>{t.title}</span>
                <small>{t.overdue ? 'overdue' : fmtDate(t.due)}</small>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>Recommendations & things people forget</h2>
          <div className="recs">
            {recs.slice(0, 5).map((r) => (
              <div key={r.title} className={'rec ' + r.level}>
                <b>{r.title}</b>
                <p>{r.body}</p>
              </div>
            ))}
          </div>
          {recs.length > 5 && (
            <button className="ghost" onClick={() => go('advice')}>
              See all {recs.length} →
            </button>
          )}
        </section>
      </div>
    </div>
  )
}

export function Advice({ state }: { state: AppState }) {
  const recs = recommendations(state)
  return (
    <div className="stack">
      <h1>Advice for your wedding</h1>
      <p className="muted">Generated from your preferences. Updates as you change settings and book vendors.</p>
      <div className="recs">
        {recs.map((r) => (
          <div key={r.title} className={'rec ' + r.level}>
            <span className={'pill ' + (r.level === 'urgent' ? 'overdue' : r.level === 'important' ? 'now' : 'later')}>{r.level}</span>
            <b>{r.title}</b>
            <p>{r.body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
