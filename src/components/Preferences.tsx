import { useState } from 'react'
import { CATEGORIES, type CategoryId } from '../data/knowledge'
import { money, octoberDates } from '../plan'
import type { AppState, Prefs } from '../types'
import type { Update } from '../App'

export function Preferences({ state, update, onboarding }: { state: AppState; update: Update; onboarding?: boolean }) {
  const p = state.prefs
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => update((s) => ({ ...s, prefs: { ...s.prefs, [k]: v } }))
  const [regionsText, setRegionsText] = useState(p.regions.join(', '))
  const toggleDate = (iso: string) =>
    set('candidateDates', p.candidateDates.includes(iso) ? p.candidateDates.filter((d) => d !== iso) : [...p.candidateDates, iso].sort())
  const setRange = (k: 'guestsMin' | 'guestsMax', v: number) =>
    update((s) => {
      const n = { ...s.prefs, [k]: v }
      if (n.guestsMin && n.guestsMax) n.guests = Math.round((n.guestsMin + n.guestsMax) / 2)
      return { ...s, prefs: n }
    })
  const togglePriority = (id: CategoryId) =>
    set('priorities', p.priorities.includes(id) ? p.priorities.filter((x) => x !== id) : [...p.priorities, id].slice(-3))

  return (
    <div className="stack">
      {onboarding && (
        <div className="hero">
          <h1>Let's build your wedding plan</h1>
          <p>
            Tell me the basics. Everything here can be changed later — rough answers are fine. Your deadlines, budget split and vendor emails
            are all generated from these.
          </p>
        </div>
      )}

      <section className="card">
        <h2>The couple</h2>
        <div className="grid2">
          <label>
            Partner 1<input value={p.partner1} onChange={(e) => set('partner1', e.target.value)} placeholder="First name" />
          </label>
          <label>
            Partner 2<input value={p.partner2} onChange={(e) => set('partner2', e.target.value)} placeholder="First name" />
          </label>
          <label>
            Your name (signs emails)
            <input value={p.myName} onChange={(e) => set('myName', e.target.value)} placeholder="Full name" />
          </label>
          <label>
            Phone (in email signature)
            <input value={p.phone} onChange={(e) => set('phone', e.target.value)} placeholder="optional" />
          </label>
          <label className="span2">
            Reply-to email (where vendors should answer)
            <input value={p.myEmail} onChange={(e) => set('myEmail', e.target.value)} placeholder="ideally a shared wedding inbox" />
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Date & place</h2>
        <div className="grid2">
          <label>
            Wedding date (leave blank if not decided)
            <input type="date" value={p.date} min="2027-01-01" max="2028-12-31" onChange={(e) => set('date', e.target.value)} />
          </label>
          <label>
            How to describe the date until it's set
            <input value={p.dateFlexText} onChange={(e) => set('dateFlexText', e.target.value)} />
          </label>
          <label>
            City / region
            <input value={p.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Ottawa, ON" />
          </label>
          <label>
            Country
            <select value={p.country} onChange={(e) => set('country', e.target.value as Prefs['country'])}>
              <option>Canada</option>
              <option>USA</option>
              <option>Other</option>
            </select>
          </label>
        </div>
        <label>
          Regions you're comparing (comma separated)
          <input
            value={regionsText}
            onChange={(e) => setRegionsText(e.target.value)}
            onBlur={() => set('regions', regionsText.split(',').map((r) => r.trim()).filter(Boolean))}
            placeholder="e.g. Ottawa, GTA"
          />
        </label>
        <h3>Candidate dates</h3>
        <p className="muted small">
          Pick every October 2027 date you'd accept. Church and venue emails list all of them so each place can tell you which are free. Deadlines
          use the earliest one until you set a final date above.
        </p>
        <div className="chips">
          {octoberDates(p.country).map((d) => (
            <button key={d.iso} className={'chip' + (p.candidateDates.includes(d.iso) ? ' on' : '')} onClick={() => toggleDate(d.iso)} title={d.note}>
              <b>{d.label}</b>
              <small>{d.note}</small>
            </button>
          ))}
        </div>
        <div className="toggles">
          <label className="check">
            <input type="checkbox" checked={p.openToFridaySunday} onChange={(e) => set('openToFridaySunday', e.target.checked)} />
            Open to a Friday or Sunday if it saves money
          </label>
          <label className="check">
            <input type="checkbox" checked={p.outdoor} onChange={(e) => set('outdoor', e.target.checked)} />
            Hoping for an outdoor ceremony or reception
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Size & budget</h2>
        <div className="grid3">
          <label>
            Total budget
            <input type="number" min={0} step={500} value={p.budget || ''} onChange={(e) => set('budget', Number(e.target.value))} />
          </label>
          <label>
            Currency
            <select value={p.currency} onChange={(e) => set('currency', e.target.value)}>
              <option>CAD</option>
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
            </select>
          </label>
          <label>
            Guests (planning number)
            <input type="number" min={0} value={p.guests || ''} onChange={(e) => set('guests', Number(e.target.value))} />
          </label>
          <label>
            Guest range — low
            <input type="number" min={0} value={p.guestsMin || ''} onChange={(e) => setRange('guestsMin', Number(e.target.value))} />
          </label>
          <label>
            Guest range — high
            <input type="number" min={0} value={p.guestsMax || ''} onChange={(e) => setRange('guestsMax', Number(e.target.value))} />
          </label>
        </div>
        <p className="muted small">Emails quote the range (e.g. "60–80 guests"); budgets use the planning number.</p>
        {p.budget > 0 && p.guests > 0 && (
          <p className="muted">
            ≈ {money(p.budget / p.guests, p.currency)} per guest. Recent surveys put the average wedding around $34–36k USD total and catering
            around $80/guest before service charges and tax.
          </p>
        )}
      </section>

      <section className="card">
        <h2>Ceremony & style</h2>
        <div className="grid2">
          <label>
            Ceremony type
            <select value={p.ceremonyType} onChange={(e) => set('ceremonyType', e.target.value as Prefs['ceremonyType'])}>
              <option value="undecided">Not sure yet</option>
              <option value="catholic">Catholic church</option>
              <option value="religious">Other religious</option>
              <option value="civil">Civil / non-religious</option>
            </select>
          </label>
          {p.ceremonyType === 'catholic' && (
            <label>
              Your home parish (used in church emails)
              <input value={p.homeParish} onChange={(e) => set('homeParish', e.target.value)} placeholder="e.g. St. Patrick's Basilica, Ottawa" />
            </label>
          )}
          <label>
            Style / vibe (used in emails)
            <input value={p.style} onChange={(e) => set('style', e.target.value)} placeholder="e.g. classic, rustic barn, elegant black-tie" />
          </label>
        </div>
        <label className="check">
          <input type="checkbox" checked={p.sameVenue} onChange={(e) => set('sameVenue', e.target.checked)} />
          Ceremony and reception at the same venue
        </label>
      </section>

      <section className="card">
        <h2>Your top 3 priorities</h2>
        <p className="muted">Where you'd rather splurge. These get flagged across the plan so you know where to spend first.</p>
        <div className="chips">
          {CATEGORIES.filter((c) => c.vendor).map((c) => (
            <button key={c.id} className={'chip small' + (p.priorities.includes(c.id) ? ' on' : '')} onClick={() => togglePriority(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </section>

      {onboarding && (
        <button className="primary big" onClick={() => update((s) => ({ ...s, onboarded: true }))}>
          Build my plan →
        </button>
      )}
    </div>
  )
}
