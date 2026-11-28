import { CATEGORY_BY_ID } from '../data/knowledge'
import { fmtDate, tasks, weddingDate, type TaskView } from '../plan'
import type { AppState } from '../types'
import type { Update } from '../App'

export function Timeline({ state, update }: { state: AppState; update: Update }) {
  const ts = tasks(state)
  const w = weddingDate(state.prefs)
  const groups = new Map<string, TaskView[]>()
  for (const t of ts) {
    const key = t.overdue ? 'Catch up now' : t.due.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(t)
  }
  const toggle = (id: string) => update((s) => ({ ...s, tasks: { ...s.tasks, [id]: !s.tasks[id] } }))

  return (
    <div className="stack">
      <h1>Timeline</h1>
      <p className="muted">
        Every task is scheduled backwards from {fmtDate(w)}. Anything whose ideal time has already passed is moved into <b>Catch up now</b> —
        with under a year, that's expected. Booking a vendor in the Vendors tab ticks off its "Book…" task automatically.
      </p>
      {[...groups.entries()].map(([month, items]) => (
        <section key={month} className={'card' + (month === 'Catch up now' ? ' alert' : '')}>
          <h2>
            {month} <small className="muted">{items.filter((i) => i.done).length}/{items.length} done</small>
          </h2>
          <ul className="checklist">
            {items.map((t) => (
              <li key={t.id} className={t.done ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                  <div>
                    <div className="title">
                      {t.title}
                      {t.category && <span className="pill">{CATEGORY_BY_ID[t.category].icon} {CATEGORY_BY_ID[t.category].name}</span>}
                    </div>
                    {t.detail && <div className="muted small">{t.detail}</div>}
                  </div>
                  <small className="due">{fmtDate(t.due)}</small>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
