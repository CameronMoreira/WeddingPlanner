import { useState } from 'react'
import { CATEGORY_BY_ID } from '../data/knowledge'
import { EVIDENCE, evidenceFor, type Evidence } from '../data/evidence'
import { fmtDate, tasks, weddingDate, type TaskView } from '../plan'
import type { AppState } from '../types'
import type { Update } from '../App'

const STRENGTH_LABEL: Record<Evidence['strength'], string> = {
  sourced: 'Backed by sources',
  mixed: 'Sources differ or partly cover it',
  convention: 'Common practice',
}
const STRENGTH_PILL: Record<Evidence['strength'], string> = { sourced: 'done', mixed: 'now', convention: 'later' }

function EvidenceCard({ e }: { e: Evidence }) {
  return (
    <div className="evidence" id={'ev-' + e.id}>
      <div className="row between wrap">
        <b>{e.topic}</b>
        <span className={'pill ' + STRENGTH_PILL[e.strength]}>{STRENGTH_LABEL[e.strength]}</span>
      </div>
      <div className="small">
        <span className="muted">In the app: </span>
        {e.appRule}
      </div>
      <ul className="small">
        {e.findings.map((f) => (
          <li key={f.url + f.says}>
            <a href={f.url} target="_blank" rel="noreferrer">
              {f.source}
            </a>
            : {f.says}
          </li>
        ))}
      </ul>
      {e.note && <div className="small muted">{e.note}</div>}
    </div>
  )
}

export function Timeline({ state, update }: { state: AppState; update: Update }) {
  const ts = tasks(state)
  const w = weddingDate(state.prefs)
  const [why, setWhy] = useState<string | null>(null)
  const [showResearch, setShowResearch] = useState(false)
  const groups = new Map<string, TaskView[]>()
  for (const t of ts) {
    const key = t.overdue ? 'Catch up now' : t.due.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(t)
  }
  const toggle = (id: string) => update((s) => ({ ...s, tasks: { ...s.tasks, [id]: !s.tasks[id] } }))
  const counts = { sourced: 0, mixed: 0, convention: 0 }
  EVIDENCE.forEach((e) => counts[e.strength]++)

  return (
    <div className="stack">
      <h1>Timeline</h1>
      <p className="muted">
        Every task is scheduled backwards from {fmtDate(w)}. Anything whose ideal time has already passed is moved into <b>Catch up now</b> —
        with under a year, that's expected. Booking a vendor in the Vendors tab ticks off its "Book…" task automatically.
      </p>

      <section className="card research">
        <button className="linkish research-head" onClick={() => setShowResearch(!showResearch)} aria-expanded={showResearch}>
          <div>
            <h2>Why these dates? The research behind this timeline</h2>
            <div className="muted small">
              {EVIDENCE.length} rules · {counts.sourced} backed by sources · {counts.mixed} where sources differ · {counts.convention} common practice
            </div>
          </div>
          <span className="chev">{showResearch ? '▾' : '▸'}</span>
        </button>
        {showResearch && (
          <div className="stack">
            <div className="small">
              <p>
                <b>How dates are worked out.</b> Each vendor type has a booking window in months before the wedding (for example, the venue is 18 to
                12 months). The window's start is when you'd ideally begin; its end is the latest comfortable booking date. Checklist tasks have a
                single "do by" point. Until you pick a final date, everything counts back from your earliest candidate date, so no deadline is too
                late.
              </p>
              <p>
                <b>Where the numbers come from.</b> Wedding planning guides (Joy, Bridebook Canada, The Knot, D Magazine), a planner interview
                (AOL), bridal retailers (David's Bridal, WeddingWire, Azazie), Ontario and city marriage-licence pages, and Catholic parish and
                diocese pages. Researched November 2026. Where sources give different ranges, the app leans earlier because October is peak season.
                Where a number is just common practice, it's labelled that way.
              </p>
            </div>
            {EVIDENCE.map((e) => (
              <EvidenceCard key={e.id} e={e} />
            ))}
          </div>
        )}
      </section>

      {[...groups.entries()].map(([month, items]) => (
        <section key={month} className={'card' + (month === 'Catch up now' ? ' alert' : '')}>
          <h2>
            {month} <small className="muted">{items.filter((i) => i.done).length}/{items.length} done</small>
          </h2>
          <ul className="checklist">
            {items.map((t) => {
              const ev = evidenceFor(t.id, t.category)
              return (
                <li key={t.id} className={t.done ? 'done' : ''}>
                  <label>
                    <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                    <div>
                      <div className="title">
                        {t.title}
                        {t.category && (
                          <span className="pill">
                            {CATEGORY_BY_ID[t.category].icon} {CATEGORY_BY_ID[t.category].name}
                          </span>
                        )}
                      </div>
                      {t.detail && <div className="muted small">{t.detail}</div>}
                      {ev && (
                        <button
                          className="whylink"
                          onClick={(e) => {
                            e.preventDefault()
                            setWhy(why === t.id ? null : t.id)
                          }}
                        >
                          {why === t.id ? 'Hide sources' : 'Why this date?'}
                        </button>
                      )}
                      {ev && why === t.id && <EvidenceCard e={ev} />}
                    </div>
                    <small className="due">{fmtDate(t.due)}</small>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
