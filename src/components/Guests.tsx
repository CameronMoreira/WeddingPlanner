import { useState } from 'react'
import { uid } from '../store'
import type { AppState, Guest } from '../types'
import type { Update } from '../App'

export function Guests({ state, update }: { state: AppState; update: Update }) {
  const [bulk, setBulk] = useState('')
  const [group, setGroup] = useState('Family')
  const gs = state.guests
  const headcount = gs.reduce((s, g) => s + 1 + (g.plusOne ? 1 : 0), 0)
  const yes = gs.filter((g) => g.rsvp === 'yes').reduce((s, g) => s + 1 + (g.plusOne ? 1 : 0), 0)
  const patch = (id: string, ch: Partial<Guest>) => update((s) => ({ ...s, guests: s.guests.map((g) => (g.id === id ? { ...g, ...ch } : g)) }))
  const add = () => {
    const rows: Guest[] = bulk
      .split(/\r?\n/)
      .map((l) => l.split(/\t|,/).map((x) => x.trim()))
      .filter((r) => r[0])
      .map((r) => ({ id: uid(), name: r[0], email: r[1] || '', side: r[2] || '', group, plusOne: false, rsvp: 'pending' }))
    update((s) => ({ ...s, guests: [...s.guests, ...rows] }))
    setBulk('')
  }

  return (
    <div className="stack">
      <h1>Guests</h1>
      <div className="stats">
        <div className="stat">
          <span>Headcount (incl. plus-ones)</span>
          <b className={headcount > state.prefs.guests ? 'bad' : ''}>{headcount}</b>
          <small className="muted">target {state.prefs.guests}</small>
        </div>
        <div className="stat">
          <span>Attending</span>
          <b>{yes}</b>
        </div>
        <div className="stat">
          <span>With email</span>
          <b>{gs.filter((g) => g.email).length}</b>
          <small className="muted">for save-the-dates in Outreach</small>
        </div>
      </div>

      <section className="card">
        <h2>Add guests</h2>
        <p className="muted small">One per line: name, email, side (e.g. "Bride", "Groom"). Paste from a spreadsheet works.</p>
        <textarea rows={4} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={'Aunt Maria, maria@example.com, Bride\nJohn Smith, john@example.com, Groom'} />
        <div className="row gap">
          <label className="inline">
            Group
            <input value={group} onChange={(e) => setGroup(e.target.value)} />
          </label>
          <button className="primary" onClick={add} disabled={!bulk.trim()}>
            Add guests
          </button>
        </div>
      </section>

      {gs.length > 0 && (
        <section className="card">
          <div className="tablewrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Side</th>
                  <th>Group</th>
                  <th>+1</th>
                  <th>RSVP</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {gs.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <input value={g.name} onChange={(e) => patch(g.id, { name: e.target.value })} />
                    </td>
                    <td>
                      <input value={g.email} onChange={(e) => patch(g.id, { email: e.target.value })} />
                    </td>
                    <td>
                      <input value={g.side} onChange={(e) => patch(g.id, { side: e.target.value })} />
                    </td>
                    <td>
                      <input value={g.group} onChange={(e) => patch(g.id, { group: e.target.value })} />
                    </td>
                    <td>
                      <input type="checkbox" checked={g.plusOne} onChange={(e) => patch(g.id, { plusOne: e.target.checked })} />
                    </td>
                    <td>
                      <select value={g.rsvp} onChange={(e) => patch(g.id, { rsvp: e.target.value as Guest['rsvp'] })}>
                        <option>pending</option>
                        <option>yes</option>
                        <option>no</option>
                      </select>
                    </td>
                    <td>
                      <button className="icon" onClick={() => update((s) => ({ ...s, guests: s.guests.filter((x) => x.id !== g.id) }))}>
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
