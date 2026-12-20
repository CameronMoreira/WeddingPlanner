import { lazy, Suspense, useCallback, useState } from 'react'
import { usePersistentState } from './store'
import type { AppState } from './types'
import { Preferences } from './components/Preferences'
import { Advice, Overview } from './components/Overview'
import { Timeline } from './components/Timeline'
import { Vendors } from './components/Vendors'
import { Budget } from './components/Budget'
import { Outreach } from './components/Outreach'
import { Guests } from './components/Guests'
import { Favourites, Venues } from './components/Venues'
import { Reading } from './components/Reading'
import { STATIC_SITE } from './env'

const VenueMap = lazy(() => import('./components/VenueMap'))

export type Update = (fn: (s: AppState) => AppState) => void
export type Tab = 'overview' | 'timeline' | 'venues' | 'map' | 'favourites' | 'vendors' | 'budget' | 'outreach' | 'guests' | 'reading' | 'advice' | 'settings'

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'reading', label: 'Need to know' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'venues', label: 'Venues' },
  { id: 'map', label: 'Map' },
  { id: 'favourites', label: '★ Favourites' },
  { id: 'vendors', label: 'Vendors' },
  { id: 'outreach', label: 'Outreach' },
  { id: 'budget', label: 'Budget' },
  { id: 'guests', label: 'Guests' },
  { id: 'advice', label: 'Advice' },
  { id: 'settings', label: 'Settings' },
]

export default function App() {
  const { state, setState, loaded, saveStatus } = usePersistentState()
  const [tab, setTab] = useState<Tab>('overview')
  const update: Update = useCallback((fn) => setState((s) => fn(s)), [setState])

  if (!loaded) return <div className="loading">Loading your plan…</div>

  if (!state.onboarded)
    return (
      <main className="main narrow">
        <Preferences state={state} update={update} onboarding />
      </main>
    )

  const exportPlan = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `wedding-plan-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importPlan = (file: File) => {
    file.text().then((t) => {
      try {
        const s = JSON.parse(t)
        if (confirm('Replace your current plan with this backup?')) setState(s)
      } catch {
        alert('That file is not a valid plan backup.')
      }
    })
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo">❦</span> Wedding Planner
        </div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
        <small className={'save ' + saveStatus}>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : 'Saved in browser only'}</small>
      </header>
      <main className="main">
        {tab === 'overview' && <Overview state={state} go={setTab} />}
        {tab === 'timeline' && <Timeline state={state} update={update} />}
        {tab === 'venues' && <Venues state={state} update={update} />}
        {tab === 'map' && (
          <Suspense fallback={<div className="loading">Loading the map…</div>}>
            <VenueMap />
          </Suspense>
        )}
        {tab === 'favourites' && <Favourites state={state} update={update} goVenues={() => setTab('venues')} />}
        {tab === 'reading' && <Reading state={state} update={update} />}
        {tab === 'vendors' && <Vendors state={state} update={update} />}
        {tab === 'budget' && <Budget state={state} update={update} />}
        {tab === 'outreach' && <Outreach state={state} update={update} />}
        {tab === 'guests' && <Guests state={state} update={update} />}
        {tab === 'advice' && <Advice state={state} />}
        {tab === 'settings' && (
          <div className="stack">
            <h1>Settings</h1>
            <Preferences state={state} update={update} />
            <section className="card">
              <h2>Backup</h2>
              <p className="muted small">
                {STATIC_SITE
                  ? 'On this hosted version your plan is saved only in this browser. Export a backup to move it to another device or into the local app, and Import one to bring your plan here.'
                  : 'Your plan is saved to data/plan.json in this project folder. Export a copy now and then.'}
              </p>
              <div className="row gap">
                <button onClick={exportPlan}>Export backup</button>
                <label className="button">
                  Import backup
                  <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importPlan(e.target.files[0])} />
                </label>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
