import { useEffect, useState } from 'react'
import { READING, readMinutes } from '../data/reading'
import type { AppState } from '../types'
import type { Update } from '../App'

const isoToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function Reading({ state, update }: { state: AppState; update: Update }) {
  const start = state.readingStart ?? isoToday()
  useEffect(() => {
    if (!state.readingStart) update((s) => ({ ...s, readingStart: isoToday() }))
  }, [state.readingStart, update])

  const firstUnread = READING.find((a) => !state.readDone[a.id])
  const [openId, setOpenId] = useState<string | null>(firstUnread?.id ?? null)
  const done = READING.filter((a) => state.readDone[a.id]).length
  const [y, m, d] = start.split('-').map(Number)
  const dayDate = (day: number) => new Date(y, m - 1, d + day - 1)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const toggleRead = (id: string) => update((s) => ({ ...s, readDone: { ...s.readDone, [id]: !s.readDone[id] } }))

  return (
    <div className="stack narrowish">
      <h1>Need to know</h1>
      <p className="muted">
        One short read a day for the next week, most important first. Each is 5–10 minutes and ends with a few things to do. Written for your
        situation: a Catholic wedding in October 2027, Ottawa or the GTA, about $20k and 60–80 guests.
      </p>
      <div className="stats">
        <div className="stat">
          <span>Read</span>
          <b>
            {done}/{READING.length}
          </b>
          <div className="bar">
            <i style={{ width: `${(done / READING.length) * 100}%` }} />
          </div>
        </div>
        <div className="stat">
          <span>Total reading time</span>
          <b>{READING.reduce((s, a) => s + readMinutes(a), 0)} min</b>
        </div>
      </div>

      {READING.map((a) => {
        const date = dayDate(a.day)
        const isToday = date.getTime() === today.getTime()
        const open = openId === a.id
        const read = !!state.readDone[a.id]
        return (
          <article key={a.id} className={'card article' + (read ? ' read' : '') + (isToday ? ' today' : '')}>
            <button className="article-head linkish" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open}>
              <div className="daybadge">
                <small>Day</small>
                <b>{a.day}</b>
              </div>
              <div className="grow">
                <div className="muted small">
                  {date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                  {isToday && <span className="pill now">today</span>} · {readMinutes(a)} min read {read && <span className="pill done">read</span>}
                </div>
                <h2>{a.title}</h2>
                <div className="muted small">{a.why}</div>
              </div>
              <span className="chev">{open ? '▾' : '▸'}</span>
            </button>
            {open && (
              <div className="article-body">
                {a.sections.map((s) => (
                  <section key={s.h}>
                    <h3>{s.h}</h3>
                    {s.p?.map((t) => (
                      <p key={t.slice(0, 40)}>{t}</p>
                    ))}
                    {s.list && (
                      <ul>
                        {s.list.map((t) => (
                          <li key={t.slice(0, 40)}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                <div className="todo">
                  <b>Do this after reading</b>
                  <ul>
                    {a.actions.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
                <button className={read ? '' : 'primary'} onClick={() => toggleRead(a.id)}>
                  {read ? 'Mark as unread' : 'Mark as read ✓'}
                </button>
              </div>
            )}
          </article>
        )
      })}
      <p className="muted small">General guidance only. Church requirements vary by parish and diocese, so confirm details with your priest.</p>
    </div>
  )
}
