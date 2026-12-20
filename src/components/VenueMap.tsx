import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import sheet from '../data/venue-map.json'
import { money } from '../plan'

/** One row of docs/Venue Costs.xlsx, written by scripts/sync-venue-map.ts */
interface MapVenue {
  name: string
  region: string
  address: string
  price?: number
  /** how firm the price is, e.g. "Confirmed Saturday rate" */
  basis?: string
  roomFee?: number
  website?: string
  notes: string
  source?: string
  contact?: string
  contactLink?: string
  lat?: number
  lon?: number
  exact?: boolean
}
type Pinned = MapVenue & { lat: number; lon: number }

const VENUES = sheet.venues as MapVenue[]
const REGIONS = [...new Set(VENUES.map((v) => v.region))]
const feeRate = (1 + sheet.service) * (1 + sheet.hst)
const pct = (n: number) => `${Math.round(n * 100)}%`

const BANDS = [
  { id: 'low', label: 'Under $120', test: (p?: number) => p != null && p < 120 },
  { id: 'mid', label: '$120–$150', test: (p?: number) => p != null && p >= 120 && p <= 150 },
  { id: 'high', label: 'Over $150', test: (p?: number) => p != null && p > 150 },
  { id: 'none', label: 'No price yet', test: (p?: number) => p == null },
]
const bandOf = (v: MapVenue) => BANDS.find((b) => b.test(v.price))!.id

const icon = (v: MapVenue, on: boolean) =>
  L.divIcon({
    className: '',
    html: `<span class="pin ${bandOf(v)}${on ? ' on' : ''}"></span>`,
    iconSize: on ? [34, 34] : [24, 24],
    iconAnchor: on ? [17, 34] : [12, 24],
  })

function Details({ v, close }: { v: MapVenue; close: () => void }) {
  const per = v.price
  const all = per != null ? per * feeRate : undefined
  return (
    <>
      <div className="row between">
        <h2>{v.name}</h2>
        <button className="icon" onClick={close} aria-label="Close details">
          ✕
        </button>
      </div>
      <p className="muted">
        {v.region} · {v.address || 'Address not confirmed'}
      </p>
      {v.lat != null && !v.exact && <p className="small">This pin marks the street or town, not the exact building.</p>}
      <table className="table compact">
        <tbody>
          <tr>
            <td>
              Per person, Saturday in October
              {per != null && v.basis && <div className="muted small">{v.basis}</div>}
            </td>
            <td className="r">{per != null ? <b>{money(per)}</b> : 'Not published'}</td>
          </tr>
          {per != null && all != null && (
            <>
              <tr>
                <td>
                  With {pct(sheet.service)} service + {pct(sheet.hst)} HST
                </td>
                <td className="r">{money(all)}</td>
              </tr>
              <tr>
                <td>Food for {sheet.guests} guests</td>
                <td className="r">{money(per * sheet.guests)}</td>
              </tr>
              <tr>
                <td>Food for {sheet.guests} guests, with fees</td>
                <td className="r">
                  <b>{money(all * sheet.guests)}</b>
                </td>
              </tr>
            </>
          )}
          <tr>
            <td>Room fee</td>
            <td className="r">{v.roomFee != null ? money(v.roomFee) : 'None listed'}</td>
          </tr>
        </tbody>
      </table>
      {v.notes && <p className="small">{v.notes}</p>}
      <div className="maplinks">
        {v.website && (
          <a className="button" href={v.website} target="_blank" rel="noreferrer">
            Website ↗
          </a>
        )}
        <a
          className="button"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name.replace(/\s*\(.*?\)/g, '')}, ${v.address || 'Ontario'}`)}`}
          target="_blank"
          rel="noreferrer"
        >
          Open in Google Maps ↗
        </a>
        {v.source && (
          <a className="button" href={v.source} target="_blank" rel="noreferrer">
            Price source ↗
          </a>
        )}
      </div>
      {v.contact && (
        <p className="small">
          Contact:{' '}
          {v.contactLink ? (
            <a href={v.contactLink} target="_blank" rel="noreferrer">
              {v.contact}
            </a>
          ) : (
            v.contact
          )}
        </p>
      )}
    </>
  )
}

export default function VenueMap() {
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const [region, setRegion] = useState('all')
  const [bands, setBands] = useState<string[]>(BANDS.map((b) => b.id))
  const [sel, setSel] = useState<string | null>(null)

  const inRegion = useMemo(() => VENUES.filter((v) => region === 'all' || v.region === region), [region])
  const shown = useMemo(() => inRegion.filter((v): v is Pinned => v.lat != null && v.lon != null && bands.includes(bandOf(v))), [inRegion, bands])
  const unplaced = inRegion.filter((v) => v.lat == null)
  const open = shown.find((v) => v.name === sel)

  useEffect(() => {
    const pins = markers.current
    const m = L.map(box.current!)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m)
    map.current = m
    const resize = new ResizeObserver(() => m.invalidateSize())
    resize.observe(box.current!)
    return () => {
      resize.disconnect()
      m.remove()
      map.current = null
      pins.clear()
    }
  }, [])

  // pins for the current filters
  useEffect(() => {
    const m = map.current!
    for (const mk of markers.current.values()) mk.remove()
    markers.current.clear()
    for (const v of shown) {
      const mk = L.marker([v.lat, v.lon], { icon: icon(v, false), title: v.name, riseOnHover: true })
      mk.on('click', () => setSel(v.name)).addTo(m)
      markers.current.set(v.name, mk)
    }
  }, [shown])

  // frame the chosen region; price filters leave the view alone
  useEffect(() => {
    const pts = inRegion.filter((v) => v.lat != null).map((v) => [v.lat!, v.lon!] as L.LatLngTuple)
    if (pts.length) map.current!.fitBounds(pts, { padding: [36, 36], maxZoom: 13, animate: false })
  }, [inRegion])

  // highlight the open venue
  useEffect(() => {
    const v = shown.find((x) => x.name === sel)
    const mk = v && markers.current.get(v.name)
    if (!v || !mk) return
    mk.setIcon(icon(v, true)).setZIndexOffset(1000)
    if (window.matchMedia('(max-width: 900px)').matches) panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return () => {
      mk.setIcon(icon(v, false)).setZIndexOffset(0)
    }
  }, [sel, shown])

  const toggle = (id: string) => setBands((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]))

  return (
    <div className="stack">
      <h1>Venue map</h1>
      <div className="filters">
        <div className="seg">
          {['all', ...REGIONS].map((r) => (
            <button key={r} className={region === r ? 'on' : ''} aria-pressed={region === r} onClick={() => setRegion(r)}>
              {r === 'all' ? 'All regions' : r}
            </button>
          ))}
        </div>
        {BANDS.map((b) => (
          <label key={b.id} className="check">
            <input type="checkbox" checked={bands.includes(b.id)} onChange={() => toggle(b.id)} />
            <span className={'pindot ' + b.id} /> {b.label}
          </label>
        ))}
        <span className="muted small">
          {shown.length} of {VENUES.length} venues
        </span>
      </div>
      <div className="mapwrap">
        <div ref={box} className="mapbox" role="region" aria-label="Map of wedding venues" />
        <section ref={panel} className="card mappanel" aria-live="polite">
          {open ? <Details v={open} close={() => setSel(null)} /> : <p className="muted">Select a pin to see that venue's prices, notes and contact.</p>}
        </section>
      </div>
      {unplaced.length > 0 && <p className="muted small">Not on the map (no location found): {unplaced.map((v) => v.name).join(', ')}.</p>}
    </div>
  )
}
