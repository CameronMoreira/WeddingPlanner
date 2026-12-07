import { useEffect, useRef, useState } from 'react'
import type { AppState } from './types'
import { STATIC_SITE } from './env'

export const DEFAULT_STATE: AppState = {
  version: 1,
  onboarded: false,
  prefs: {
    partner1: '',
    partner2: '',
    myName: '',
    myEmail: '',
    phone: '',
    date: '',
    dateFlexText: 'a Saturday in October 2027',
    location: '',
    regions: [],
    candidateDates: [],
    guestsMin: 0,
    guestsMax: 0,
    homeParish: '',
    country: 'Canada',
    currency: 'CAD',
    budget: 35000,
    guests: 120,
    ceremonyType: 'undecided',
    sameVenue: false,
    outdoor: false,
    style: '',
    priorities: ['venue', 'photo', 'catering'],
    openToFridaySunday: true,
  },
  vendors: [],
  guests: [],
  tasks: {},
  budget: {},
  emailLog: [],
  templateOverrides: {},
  starredVenues: [],
  venueNotes: {},
  customVenues: [],
  readDone: {},
}

const LS_KEY = 'wedding-planner-state'

/** Loads/saves state. Primary store is data/plan.json via the local API; localStorage is a fallback copy. */
export function usePersistentState() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE)
  const [loaded, setLoaded] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'local-only'>('saved')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    ;(async () => {
      let s: AppState | null = null
      if (!STATIC_SITE)
        try {
          const r = await fetch('/api/state')
          if (r.ok) s = await r.json()
        } catch {
          /* server not available */
        }
      if (!s) {
        try {
          const raw = localStorage.getItem(LS_KEY)
          if (raw) s = JSON.parse(raw)
        } catch {
          /* ignore */
        }
      }
      if (s) setState({ ...DEFAULT_STATE, ...s, prefs: { ...DEFAULT_STATE.prefs, ...s.prefs } })
      setLoaded(true)
    })()
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
    if (STATIC_SITE) {
      setSaveStatus('local-only')
      return
    }
    setSaveStatus('saving')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(async () => {
      try {
        const r = await fetch('/api/state', { method: 'PUT', body: JSON.stringify(state) })
        setSaveStatus(r.ok ? 'saved' : 'local-only')
      } catch {
        setSaveStatus('local-only')
      }
    }, 500)
  }, [state, loaded])

  return { state, setState, loaded, saveStatus }
}

export const uid = () => Math.random().toString(36).slice(2, 10)
