import { useState } from 'react'
import { CATEGORIES, CATEGORY_BY_ID, type CategoryId } from '../data/knowledge'
import { budgetPlanned, categoryPlans, fmtDate, money, mergeFields, render, vendorSearchLinks } from '../plan'
import { uid } from '../store'
import type { AppState, Vendor, VendorStatus } from '../types'
import type { Update } from '../App'
import { URGENCY_LABEL } from './Overview'

export const STATUSES: VendorStatus[] = ['idea', 'contacted', 'replied', 'quoted', 'booked', 'declined']

const blank = (category: CategoryId): Vendor => ({
  id: uid(),
  category,
  name: '',
  contact: '',
  email: '',
  phone: '',
  website: '',
  status: 'idea',
  notes: '',
})

export function Vendors({ state, update }: { state: AppState; update: Update }) {
  const plans = categoryPlans(state)
  const [sel, setSel] = useState<CategoryId>(plans.find((p) => p.urgency !== 'done')?.id ?? 'venue')
  const [draft, setDraft] = useState<Vendor>(blank(sel))
  const [bulk, setBulk] = useState('')
  const cat = CATEGORY_BY_ID[sel]
  const plan = plans.find((p) => p.id === sel)
  const vendors = state.vendors.filter((v) => v.category === sel)
  const fields = mergeFields(state, { name: '', category: sel })

  const pick = (id: CategoryId) => {
    setSel(id)
    setDraft(blank(id))
  }
  const patch = (id: string, ch: Partial<Vendor>) =>
    update((s) => ({ ...s, vendors: s.vendors.map((v) => (v.id === id ? { ...v, ...ch } : v)) }))
  const remove = (id: string) => {
    if (confirm('Remove this vendor?')) update((s) => ({ ...s, vendors: s.vendors.filter((v) => v.id !== id) }))
  }
  const add = () => {
    if (!draft.name.trim()) return
    update((s) => ({ ...s, vendors: [...s.vendors, { ...draft, category: sel }] }))
    setDraft(blank(sel))
  }
  const importBulk = () => {
    // one per line: name, email, contact, phone, website  (comma or tab separated)
    const rows = bulk
      .split(/\r?\n/)
      .map((l) => l.split(/\t|,/).map((x) => x.trim()))
      .filter((r) => r[0])
      .map((r) => ({ ...blank(sel), name: r[0], email: r[1] || '', contact: r[2] || '', phone: r[3] || '', website: r[4] || '' }))
    update((s) => ({ ...s, vendors: [...s.vendors, ...rows] }))
    setBulk('')
  }

  return (
    <div className="split">
      <aside className="catlist">
        {CATEGORIES.filter((c) => c.vendor).map((c) => {
          const pl = plans.find((p) => p.id === c.id)
          const n = state.vendors.filter((v) => v.category === c.id).length
          return (
            <button key={c.id} className={'catbtn' + (sel === c.id ? ' on' : '')} onClick={() => pick(c.id)}>
              <span>
                {c.icon} {c.name}
              </span>
              <span className="row gap4">
                {n > 0 && <small className="muted">{n}</small>}
                {pl && <i className={'dot ' + pl.urgency} title={URGENCY_LABEL[pl.urgency]} />}
              </span>
            </button>
          )
        })}
      </aside>

      <div className="stack">
        <section className="card">
          <div className="row between wrap">
            <h1>
              {cat.icon} {cat.name}
            </h1>
            {plan && <span className={'pill ' + plan.urgency}>{URGENCY_LABEL[plan.urgency]}</span>}
          </div>
          <p>{cat.why}</p>
          <div className="facts">
            {plan && (
              <div>
                <span>Book between</span>
                <b>
                  {fmtDate(plan.idealStart)} – {fmtDate(plan.deadline)}
                </b>
              </div>
            )}
            <div>
              <span>Suggested budget</span>
              <b>
                {money(budgetPlanned(state, sel), state.prefs.currency)} <small className="muted">({cat.budgetPct}%)</small>
              </b>
            </div>
            <div>
              <span>Find vendors</span>
              <b className="links">
                {vendorSearchLinks(sel, state.prefs.location).map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ))}
              </b>
            </div>
          </div>
          <div className="grid2 top">
            {cat.questions.length > 0 && (
              <div>
                <h3>Questions to ask</h3>
                <ol className="small">
                  {cat.questions.map((q) => (
                    <li key={q}>{render(q, fields)}</li>
                  ))}
                </ol>
              </div>
            )}
            <div>
              <h3>Tips</h3>
              <ul className="small">
                {cat.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>Your shortlist ({vendors.length})</h2>
          {vendors.length > 0 && (
            <div className="tablewrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Quote</th>
                    <th>Notes</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v.id}>
                      <td>
                        <input value={v.name} onChange={(e) => patch(v.id, { name: e.target.value })} />
                        <input className="sub" placeholder="contact name" value={v.contact} onChange={(e) => patch(v.id, { contact: e.target.value })} />
                        {v.website && (
                          <a className="small" href={v.website.startsWith('http') ? v.website : 'https://' + v.website} target="_blank" rel="noreferrer">
                            website ↗
                          </a>
                        )}
                      </td>
                      <td>
                        <input value={v.email} onChange={(e) => patch(v.id, { email: e.target.value })} />
                        <input className="sub" placeholder="phone" value={v.phone} onChange={(e) => patch(v.id, { phone: e.target.value })} />
                      </td>
                      <td>
                        <select className={'status ' + v.status} value={v.status} onChange={(e) => patch(v.id, { status: e.target.value as VendorStatus })}>
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        {v.lastContacted && <div className="muted small">emailed {fmtDate(new Date(v.lastContacted))}</div>}
                      </td>
                      <td>
                        <input type="number" className="num" value={v.quote ?? ''} onChange={(e) => patch(v.id, { quote: e.target.value ? Number(e.target.value) : undefined })} />
                      </td>
                      <td>
                        <textarea rows={2} value={v.notes} onChange={(e) => patch(v.id, { notes: e.target.value })} />
                      </td>
                      <td>
                        <button className="icon" onClick={() => remove(v.id)} title="Remove">
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3>Add a vendor</h3>
          <div className="addrow">
            <input placeholder="Business name *" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <input placeholder="Email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            <input placeholder="Contact name" value={draft.contact} onChange={(e) => setDraft({ ...draft, contact: e.target.value })} />
            <input placeholder="Website" value={draft.website} onChange={(e) => setDraft({ ...draft, website: e.target.value })} />
            <button className="primary" onClick={add} disabled={!draft.name.trim()}>
              Add
            </button>
          </div>
          <details>
            <summary>Paste many at once</summary>
            <p className="muted small">One vendor per line: name, email, contact, phone, website (comma or tab separated — you can paste straight from a spreadsheet).</p>
            <textarea rows={5} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={'Rosewood Estate, events@rosewood.ca, Jamie\nThe Grand Hall, info@grandhall.ca'} />
            <button onClick={importBulk} disabled={!bulk.trim()}>
              Import into {cat.name}
            </button>
          </details>
        </section>
      </div>
    </div>
  )
}
