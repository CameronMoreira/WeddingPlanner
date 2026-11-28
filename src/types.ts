import type { CategoryId } from './data/knowledge'
import type { VenueInfo } from './data/venues'

export type CeremonyType = 'catholic' | 'religious' | 'civil' | 'undecided'

export interface Prefs {
  partner1: string
  partner2: string
  myName: string
  myEmail: string
  phone: string
  /** exact date if chosen, ISO yyyy-mm-dd */
  date: string
  /** text used in emails when no exact date: e.g. "a Saturday in October 2027" */
  dateFlexText: string
  location: string
  /** regions you're comparing, e.g. ["Ottawa", "GTA"] */
  regions: string[]
  /** shortlisted dates (ISO) to ask venues/churches about */
  candidateDates: string[]
  guestsMin: number
  guestsMax: number
  homeParish: string
  country: 'Canada' | 'USA' | 'Other'
  currency: string
  budget: number
  guests: number
  ceremonyType: CeremonyType
  sameVenue: boolean
  outdoor: boolean
  style: string
  priorities: CategoryId[]
  openToFridaySunday: boolean
}

export type VendorStatus = 'idea' | 'contacted' | 'replied' | 'quoted' | 'booked' | 'declined'

export interface Vendor {
  id: string
  category: CategoryId
  name: string
  contact: string
  email: string
  phone: string
  website: string
  status: VendorStatus
  region?: string
  quote?: number
  notes: string
  lastContacted?: string
}

export interface Guest {
  id: string
  name: string
  email: string
  side: string
  group: string
  plusOne: boolean
  rsvp: 'pending' | 'yes' | 'no'
}

export interface EmailLogEntry {
  id: string
  at: string
  to: string
  name: string
  subject: string
  method: 'smtp' | 'resend' | 'gmail' | 'mailto'
}

export interface BudgetLine {
  planned?: number
  actual?: number
}

export interface AppState {
  version: 1
  onboarded: boolean
  prefs: Prefs
  vendors: Vendor[]
  guests: Guest[]
  tasks: Record<string, boolean>
  budget: Partial<Record<CategoryId, BudgetLine>>
  emailLog: EmailLogEntry[]
  templateOverrides: Record<string, { subject: string; body: string }>
  /** starred venue ids */
  starredVenues: string[]
  /** your own notes per venue: availability per candidate date, quote, comments */
  venueNotes: Record<string, VenueNote>
  /** venues you added yourself */
  customVenues: VenueInfo[]
  /** need-to-know articles you've read */
  readDone: Record<string, boolean>
  readingStart?: string
}

export type Availability = 'unknown' | 'free' | 'taken' | 'hold'

export interface VenueNote {
  availability: Record<string, Availability>
  note: string
  quote?: number
  /** photo you picked as the card image */
  cover?: string
}
