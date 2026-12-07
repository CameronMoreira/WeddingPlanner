import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_BY_ID, type CategoryId } from '../data/knowledge'
import { SPECIFIC_TEMPLATES, GENERIC_TEMPLATES, MERGE_FIELD_HELP, gmailComposeUrl, mailtoUrl, mergeFields, render, vendorInquiryTemplate, type Template } from '../plan'
import { uid } from '../store'
import type { AppState, EmailLogEntry, VendorStatus } from '../types'
import type { Update } from '../App'
import { STATUSES } from './Vendors'
import { STATIC_SITE } from '../env'

interface Recipient {
  key: string
  kind: 'vendor' | 'guest'
  id: string
  name: string
  email: string
  contact?: string
  category?: CategoryId
  region?: string
  sub: string
}

type Method = 'smtp' | 'resend' | 'gmail' | 'mailto'
interface Provider {
  id: 'smtp' | 'resend'
  label: string
  from: string
}

export function Outreach({ state, update }: { state: AppState; update: Update }) {
  const [audience, setAudience] = useState<'vendor' | 'guest'>('vendor')
  const [cats, setCats] = useState<CategoryId[]>(['venue'])
  const [statuses, setStatuses] = useState<VendorStatus[]>(['idea'])
  const [guestGroup, setGuestGroup] = useState('all')
  const [tplId, setTplId] = useState('inquiry-auto')
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [previewIdx, setPreviewIdx] = useState(0)
  const [providers, setProviders] = useState<Provider[]>([])
  const [regionFilter, setRegionFilter] = useState('all')
  const regions = state.prefs.regions
  const [method, setMethod] = useState<Method>('gmail')
  const [queue, setQueue] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string>('')

  useEffect(() => {
    if (STATIC_SITE) {
      setProviders([])
      return
    }
    fetch('/api/email/status')
      .then((r) => r.json())
      .then((s: { providers: Provider[] }) => {
        setProviders(s.providers)
        if (s.providers.length) setMethod(s.providers[0].id)
      })
      .catch(() => setProviders([]))
  }, [])

  const groups = [...new Set(state.guests.map((g) => g.group).filter(Boolean))]

  const recipients: Recipient[] = useMemo(() => {
    if (audience === 'guest')
      return state.guests
        .filter((g) => g.email && (guestGroup === 'all' || g.group === guestGroup))
        .map((g) => ({ key: 'g' + g.id, kind: 'guest', id: g.id, name: g.name, email: g.email, contact: g.name, sub: g.group }))
    return state.vendors
      .filter((v) => v.email && cats.includes(v.category) && statuses.includes(v.status) && (regionFilter === 'all' || v.region === regionFilter))
      .map((v) => ({
        key: 'v' + v.id,
        kind: 'vendor',
        id: v.id,
        name: v.name,
        email: v.email,
        contact: v.contact,
        category: v.category,
        region: v.region,
        sub: `${CATEGORY_BY_ID[v.category].name}${v.region ? ' · ' + v.region : ''} · ${v.status}`,
      }))
  }, [audience, state.guests, state.vendors, cats, statuses, guestGroup, regionFilter])


  const templates: Template[] = [
    ...(audience === 'vendor'
      ? [{ id: 'inquiry-auto', name: 'First inquiry (tailored to each vendor\'s category)', audience: 'vendor' as const, subject: '', body: '' }]
      : []),
    ...SPECIFIC_TEMPLATES.filter((t) => t.audience === audience && (!t.categories || t.categories.some((c) => cats.includes(c)))),
    ...GENERIC_TEMPLATES.filter((t) => t.audience === audience),
  ]
  const activeTplId = templates.some((t) => t.id === tplId) ? tplId : templates[0].id
  /** special templates (church, venue packages, catering) only go to vendors in their own category */
  const tplCats = templates.find((t) => t.id === activeTplId)?.categories
  const fits = (r: Recipient) => !tplCats || (!!r.category && tplCats.includes(r.category))
  const selected = recipients.filter((r) => !excluded.has(r.key) && fits(r))

  /** the base template for a recipient, with user edits applied */
  const templateFor = (r?: Recipient): Template => {
    let base: Template
    if (activeTplId === 'inquiry-auto') base = vendorInquiryTemplate(r?.category ?? cats[0] ?? 'venue')
    else base = templates.find((t) => t.id === activeTplId)!
    const o = state.templateOverrides[base.id]
    return o ? { ...base, ...o } : base
  }
  const editingTpl = templateFor(selected[previewIdx] ?? selected[0])
  const editTpl = (ch: Partial<{ subject: string; body: string }>) =>
    update((s) => ({
      ...s,
      templateOverrides: {
        ...s.templateOverrides,
        [editingTpl.id]: { subject: editingTpl.subject, body: editingTpl.body, ...ch },
      },
    }))
  const resetTpl = () =>
    update((s) => {
      const t = { ...s.templateOverrides }
      delete t[editingTpl.id]
      return { ...s, templateOverrides: t }
    })

  const build = (r: Recipient) => {
    const t = templateFor(r)
    const f = mergeFields(state, { name: r.name, contact: r.contact, category: r.category, region: r.region })
    return { to: r.email, subject: render(t.subject, f), body: render(t.body, f) }
  }

  const markSent = (rs: Recipient[], m: Method, subjects: Record<string, string>) => {
    const now = new Date().toISOString()
    const entries: EmailLogEntry[] = rs.map((r) => ({ id: uid(), at: now, to: r.email, name: r.name, subject: subjects[r.key], method: m }))
    const ids = new Set(rs.filter((r) => r.kind === 'vendor').map((r) => r.id))
    update((s) => ({
      ...s,
      emailLog: [...entries, ...s.emailLog].slice(0, 500),
      vendors: s.vendors.map((v) => (ids.has(v.id) ? { ...v, status: v.status === 'idea' ? 'contacted' : v.status, lastContacted: now } : v)),
    }))
  }

  const provider = providers.find((p) => p.id === method)
  const since = Date.now() - 86400000
  const gmailSent24h = state.emailLog.filter((e) => e.method === 'smtp' && new Date(e.at).getTime() > since).length
  const sendDirect = async () => {
    if (!provider) return
    if (provider.id === 'smtp' && gmailSent24h + selected.length > 450)
      if (!confirm(`Gmail allows about 500 recipients per 24 hours and you've sent ${gmailSent24h} already. Send anyway?`)) return
    if (!confirm(`Send ${selected.length} individual email(s) now via ${provider.label} from ${provider.from}?`)) return
    setBusy(true)
    setResult('')
    const msgs = selected.map(build)
    try {
      const r = await fetch('/api/email/send', {
        method: 'POST',
        body: JSON.stringify({ messages: msgs, fromName: state.prefs.myName, replyTo: state.prefs.myEmail, provider: provider.id }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error)
      const okEmails = new Set((data.results as { to: string; ok: boolean }[]).filter((x) => x.ok).map((x) => x.to))
      const sent = selected.filter((s) => okEmails.has(s.email))
      markSent(sent, provider.id, Object.fromEntries(sent.map((s) => [s.key, msgs[selected.indexOf(s)].subject])))
      const failed = (data.results as { to: string; ok: boolean; error?: string }[]).filter((x) => !x.ok)
      setResult(`Sent ${sent.length}/${msgs.length}.` + (failed.length ? ` Failed: ${failed.map((f) => `${f.to} (${f.error})`).join('; ')}` : ''))
    } catch (e) {
      setResult('Error: ' + (e as Error).message)
    }
    setBusy(false)
  }

  const openNextGmail = () => {
    const i = queue ?? 0
    const r = selected[i]
    if (!r) return
    const m = build(r)
    window.open(gmailComposeUrl(m.to, m.subject, m.body), '_blank')
    markSent([r], 'gmail', { [r.key]: m.subject })
    setQueue(i + 1 >= selected.length ? null : i + 1)
    setPreviewIdx(Math.min(i + 1, selected.length - 1))
    if (i + 1 >= selected.length) setResult(`Opened all ${selected.length} drafts in Gmail — review and hit Send in each tab.`)
  }

  const openMailtoBcc = () => {
    // non-personalised: render with generic fields
    const t = templateFor(selected[0])
    const f = mergeFields(state, { name: '', contact: '', category: selected[0]?.category })
    const to = state.prefs.myEmail || ''
    window.location.href = mailtoUrl(to, render(t.subject, f), render(t.body, f), selected.map((s) => s.email).join(','))
    markSent(selected, 'mailto', Object.fromEntries(selected.map((s) => [s.key, render(t.subject, f)])))
  }

  const preview = selected[previewIdx] ? build(selected[previewIdx]) : null

  return (
    <div className="stack">
      <h1>Outreach</h1>
      <p className="muted">
        Pick a group, pick a template, check the preview, send. Each vendor gets their own personalized email (their name, your date, guest
        count and category-specific questions). Sent vendors move from <i>idea</i> to <i>contacted</i> automatically.
      </p>

      <div className="grid2 top">
        <section className="card">
          <h2>1 · Who</h2>
          <div className="seg">
            <button className={audience === 'vendor' ? 'on' : ''} onClick={() => setAudience('vendor')}>
              Vendors
            </button>
            <button className={audience === 'guest' ? 'on' : ''} onClick={() => setAudience('guest')}>
              Guests
            </button>
          </div>
          {audience === 'vendor' ? (
            <>
              <h3>Categories</h3>
              <div className="chips">
                {CATEGORIES.filter((c) => c.vendor).map((c) => {
                  const n = state.vendors.filter((v) => v.category === c.id && v.email).length
                  return (
                    <button
                      key={c.id}
                      className={'chip small' + (cats.includes(c.id) ? ' on' : '')}
                      onClick={() => setCats(cats.includes(c.id) ? cats.filter((x) => x !== c.id) : [...cats, c.id])}
                    >
                      {c.icon} {c.name} {n > 0 && <small>({n})</small>}
                    </button>
                  )
                })}
              </div>
              {regions.length > 0 && (
                <>
                  <h3>Region</h3>
                  <div className="chips">
                    {['all', ...regions].map((r) => (
                      <button key={r} className={'chip small' + (regionFilter === r ? ' on' : '')} onClick={() => setRegionFilter(r)}>
                        {r === 'all' ? 'All regions' : r}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <h3>Vendor status</h3>
              <div className="chips">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    className={'chip small' + (statuses.includes(s) ? ' on' : '')}
                    onClick={() => setStatuses(statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s])}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <label>
              Guest group
              <select value={guestGroup} onChange={(e) => setGuestGroup(e.target.value)}>
                <option value="all">All guests with email</option>
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
          )}

          <h3>
            Recipients ({selected.length}/{recipients.length})
          </h3>
          {recipients.length === 0 ? (
            <p className="muted small">
              No one matches. Add {audience === 'vendor' ? 'vendors with an email address in the Vendors tab' : 'guests with emails in the Guests tab'}.
            </p>
          ) : (
            <ul className="recips">
              {recipients.map((r) => (
                <li key={r.key} className={(selected[previewIdx]?.key === r.key ? 'on' : '') + (fits(r) ? '' : ' skip')} title={fits(r) ? '' : 'This template is for a different category'}>
                  <input
                    type="checkbox"
                    checked={!excluded.has(r.key)}
                    onChange={() => {
                      const n = new Set(excluded)
                      if (n.has(r.key)) n.delete(r.key)
                      else n.add(r.key)
                      setExcluded(n)
                      setQueue(null)
                    }}
                  />
                  <button className="linkish" onClick={() => setPreviewIdx(Math.max(0, selected.findIndex((s) => s.key === r.key)))}>
                    <b>{r.name}</b> <small className="muted">{r.email}</small>
                    <small className="muted"> · {r.sub}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>2 · What</h2>
          <label>
            Template
            <select value={activeTplId} onChange={(e) => setTplId(e.target.value)}>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <input value={editingTpl.subject} onChange={(e) => editTpl({ subject: e.target.value })} />
          </label>
          <label>
            Body {activeTplId === 'inquiry-auto' && <small className="muted">(editing the {CATEGORY_BY_ID[selected[previewIdx]?.category ?? cats[0] ?? 'venue'].name} version)</small>}
            <textarea rows={14} value={editingTpl.body} onChange={(e) => editTpl({ body: e.target.value })} />
          </label>
          <div className="row between wrap">
            <small className="muted">
              Merge fields:{' '}
              {MERGE_FIELD_HELP.map((f) => (
                <code key={f}>{`{{${f}}}`}</code>
              ))}
            </small>
            {state.templateOverrides[editingTpl.id] && (
              <button className="ghost" onClick={resetTpl}>
                Reset template
              </button>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="row between wrap">
          <h2>3 · Preview & send</h2>
          {selected.length > 1 && (
            <div className="row gap4">
              <button className="icon" disabled={previewIdx === 0} onClick={() => setPreviewIdx(previewIdx - 1)}>
                ‹
              </button>
              <small>
                {Math.min(previewIdx + 1, selected.length)} / {selected.length}
              </small>
              <button className="icon" disabled={previewIdx >= selected.length - 1} onClick={() => setPreviewIdx(previewIdx + 1)}>
                ›
              </button>
            </div>
          )}
        </div>
        {preview ? (
          <div className="preview">
            <div>
              <span>To</span> {preview.to}
            </div>
            <div>
              <span>Subject</span> <b>{preview.subject}</b>
            </div>
            <pre>{preview.body}</pre>
          </div>
        ) : (
          <p className="muted">Select at least one recipient to preview.</p>
        )}
        {!state.prefs.myName && <p className="bad small">Tip: add your name in Settings so emails are signed.</p>}

        <div className="methods">
          {providers.map((pv) => (
            <label key={pv.id} className={'method' + (method === pv.id ? ' on' : '')}>
              <input type="radio" checked={method === pv.id} onChange={() => setMethod(pv.id)} />
              <div>
                <b>Send all via {pv.label}</b>
                <small>
                  From {pv.from}, one personalized email each, about one per second.
                  {pv.id === 'smtp' && ` ${gmailSent24h} sent in the last 24 h (limit ≈ 500).`}
                </small>
              </div>
            </label>
          ))}
          {providers.length === 0 && (
            <label className="method disabled">
              <input type="radio" disabled />
              <div>
                <b>Send all directly</b>
                <small>Not set up. Copy .env.example to .env and add a Gmail app password (or Resend key) to send with one click.</small>
              </div>
            </label>
          )}
          <label className={'method' + (method === 'gmail' ? ' on' : '')}>
            <input type="radio" checked={method === 'gmail'} onChange={() => setMethod('gmail')} />
            <div>
              <b>Open each in Gmail</b>
              <small>Personalized drafts open one per click in new tabs; you press Send in each.</small>
            </div>
          </label>
          <label className={'method' + (method === 'mailto' ? ' on' : '')}>
            <input type="radio" checked={method === 'mailto'} onChange={() => setMethod('mailto')} />
            <div>
              <b>One email, everyone BCC'd</b>
              <small>Opens your mail app. Same text for all (names not filled in). Best for guests.</small>
            </div>
          </label>
        </div>

        <div className="row gap wrap">
          {provider && (
            <button className="primary big" disabled={busy || !selected.length} onClick={sendDirect}>
              {busy ? 'Sending…' : `Send ${selected.length} emails via ${provider.label}`}
            </button>
          )}
          {method === 'gmail' && (
            <button className="primary big" disabled={!selected.length} onClick={openNextGmail}>
              {queue == null ? `Open draft 1 of ${selected.length} in Gmail` : `Open next draft (${queue + 1} of ${selected.length})`}
            </button>
          )}
          {method === 'mailto' && (
            <button className="primary big" disabled={!selected.length} onClick={openMailtoBcc}>
              Open mail app with {selected.length} BCC
            </button>
          )}
          {result && <span className="small">{result}</span>}
        </div>
      </section>

      {state.emailLog.length > 0 && (
        <section className="card">
          <h2>Sent log</h2>
          <div className="tablewrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>To</th>
                  <th>Subject</th>
                  <th>How</th>
                </tr>
              </thead>
              <tbody>
                {state.emailLog.slice(0, 50).map((e) => (
                  <tr key={e.id}>
                    <td className="small">{new Date(e.at).toLocaleString()}</td>
                    <td>
                      {e.name} <small className="muted">{e.to}</small>
                    </td>
                    <td className="small">{e.subject}</td>
                    <td className="small">{e.method}</td>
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
