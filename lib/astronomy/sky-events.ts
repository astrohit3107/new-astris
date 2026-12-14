/**
 * ============================================================================
 *  SKY EVENT PAGES: one page per notable event, with visibility per city
 * ============================================================================
 *  The stargazing calendar answers "what is happening over my city?". These
 *  pages answer the question people actually search for: "can I see the
 *  Geminids / the eclipse / Jupiter from India, and when?". Every number on
 *  them comes from the event engine (./events.ts), computed for each
 *  location's own coordinates. Nothing is written by hand per event.
 *
 *  WHICH EVENTS GET A PAGE (a rule, so the list cannot drift into filler)
 *    meteor showers   ZHR 15 or more (engine importance notable or major)
 *    oppositions      Mars, Jupiter and Saturn only
 *    eclipses         every lunar and solar eclipse
 *    conjunctions     only close ones, 1° or less (engine importance major)
 *  and in every case only if it can be seen, fully or partly, from at least
 *  one place in LOCATIONS. An eclipse nobody in India can see gets no page.
 *
 *  THE WINDOW IS FIXED, NOT ROLLING
 *  Pages cover CATALOGUE_FROM to CATALOGUE_TO. A rolling window would delete
 *  a page the day its event slipped out of range, so a URL Google had indexed
 *  would turn into a 404. With a fixed window a past event stays up as an
 *  archive page that says it has happened and points to the next one. Extend
 *  CATALOGUE_TO once a year to add the next year's events.
 * ========================================================================== */

import { Body, Equator, Horizon } from 'astronomy-engine'

import { eclipseEvents, conjunctionEvents, meteorEvents, oppositionEvents, type SkyEvent } from './events'
import { LOCATIONS, getLocation, observerFor, type SkyLocation } from './observer'
import { compass, nightFor, twilight } from './night'
import { METEOR_SHOWERS } from './meteor-showers'

export const CATALOGUE_FROM = '2026-11-01'
export const CATALOGUE_TO = '2028-01-31'
/** When these pages were first published; the sitemap uses it as lastmod. */
export const SKY_EVENTS_RELEASED = '2026-12-14'

/** Places whose sky decides the catalogue. Spread north, south and east. */
const CATALOGUE_REFERENCES = ['delhi', 'chennai', 'guwahati']

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export type CityVisibility = {
  location: SkyLocation
  /** Missing when the engine found no such event from this location at all. */
  event?: SkyEvent
  state: 'visible' | 'partial' | 'not-visible'
  detail: string
  /** When to look, if different from the engine's peak (a daylight pairing). */
  when?: Date
}

export interface SkyEventPage {
  slug: string
  /** Engine id at the reference location that found it. */
  id: string
  type: SkyEvent['type']
  date: string
  year: number
  title: string
  h1: string
  description: string
  /** Representative engine entry (from Delhi when Delhi sees it). */
  event: SkyEvent
  /** What equipment the event needs, in plain words. */
  equipment: string
  /** True when a dark site changes the result (meteors), false for the Moon and planets. */
  needsDarkSky: boolean
}

/* ------------------------------------------------------------- the rule */

function qualifies(e: SkyEvent): boolean {
  switch (e.type) {
    case 'METEOR_SHOWER':
      return e.importance !== 'minor'
    case 'OPPOSITION':
      return /^(Mars|Jupiter|Saturn) /.test(e.name)
    case 'ECLIPSE':
      return true
    case 'CONJUNCTION':
      return e.importance === 'major'
    default:
      return false
  }
}

/* ---------------------------------------------------------- naming rules */

function slugFor(e: SkyEvent): string {
  const [y, m] = e.date.split('-').map(Number)
  const month = MONTHS[m - 1]
  switch (e.type) {
    case 'METEOR_SHOWER':
      return `${e.id.replace(/^meteor-/, '').replace(/-\d{4}$/, '')}-meteor-shower-${y}`
    case 'OPPOSITION':
      return `${e.name.split(' ')[0].toLowerCase()}-opposition-${y}`
    case 'ECLIPSE':
      return `${e.id.startsWith('lunar') ? 'lunar' : 'solar'}-eclipse-${month}-${y}`
    case 'CONJUNCTION': {
      const [a, , b] = e.name.split(' ')
      return `${a.toLowerCase()}-${b.toLowerCase()}-conjunction-${month}-${y}`
    }
    default:
      return e.id
  }
}

function showerFor(e: SkyEvent) {
  const id = e.id.replace(/^meteor-/, '').replace(/-\d{4}$/, '')
  return METEOR_SHOWERS.find((s) => s.id === id)
}

function prettyDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${cap(MONTHS[m - 1])} ${y}`
}

function words(e: SkyEvent) {
  const [y, m] = e.date.split('-').map(Number)
  const monthYear = `${cap(MONTHS[m - 1])} ${y}`
  switch (e.type) {
    case 'METEOR_SHOWER': {
      const s = showerFor(e)!
      const short = s.name.replace(/^Southern /, '')
      return {
        title: `${short} Meteor Shower ${y}: When to Watch in India`,
        h1: `${s.name} meteor shower ${y} in India`,
        description: `When the ${s.name} peak in ${y}, how many meteors to expect from each Indian city once moonlight and radiant height are counted, and where to watch.`,
        equipment: 'Your eyes. Binoculars and telescopes do not help with meteors.',
        needsDarkSky: true,
      }
    }
    case 'OPPOSITION': {
      const p = e.name.split(' ')[0]
      return {
        title: `${p} at Opposition ${y}: Best Night to See It in India`,
        h1: `${p} at opposition, ${prettyDate(e.date)}`,
        description: `${p} is at its closest and brightest on ${prettyDate(e.date)}. How high it climbs from each Indian city, where to look and what a small telescope shows.`,
        equipment: p === 'Mars' ? 'A telescope for surface detail; the planet itself is easy to the eye.' : 'Your eyes find it; binoculars or a small telescope show the detail.',
        needsDarkSky: false,
      }
    }
    case 'ECLIPSE': {
      const lunar = e.id.startsWith('lunar')
      const kind = e.name.split(' ')[0]
      return {
        title: `${lunar ? 'Lunar' : 'Solar'} Eclipse ${prettyDate(e.date)}: Can You See It in India?`,
        h1: `${kind} ${lunar ? 'lunar' : 'solar'} eclipse, ${prettyDate(e.date)}`,
        description: lunar
          ? `Whether the ${kind.toLowerCase()} lunar eclipse of ${prettyDate(e.date)} is visible from your city in India, with timings in IST and how high the Moon will be.`
          : `Whether the solar eclipse of ${prettyDate(e.date)} is visible from your city in India, how much of the Sun is covered, timings in IST and how to watch it safely.`,
        equipment: lunar
          ? 'Nothing. A lunar eclipse is safe to watch with the naked eye.'
          : 'Certified solar eclipse glasses or a properly filtered telescope. Never look at the Sun without one.',
        needsDarkSky: false,
      }
    }
    case 'CONJUNCTION': {
      const [a, , b] = e.name.split(' ')
      return {
        title: `${a} and ${b} Together, ${monthYear}: Where to Look`,
        h1: `${a} and ${b} meet, ${prettyDate(e.date)}`,
        description: `${a} and ${b} pass within ${e.separationDeg?.toFixed(1)}° of each other on ${prettyDate(e.date)}. Where and when to look from each Indian city.`,
        equipment: 'Your eyes; binoculars frame the pair best.',
        needsDarkSky: false,
      }
    }
    default:
      return { title: e.name, h1: e.name, description: e.description, equipment: '', needsDarkSky: false }
  }
}

/* -------------------------------------------------------------- engine use */

const DAY = 86400_000
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`)

function candidatesAt(location: SkyLocation, from: Date, days: number): SkyEvent[] {
  return [
    ...meteorEvents(location, from, days),
    ...oppositionEvents(location, from, days),
    ...eclipseEvents(location, from, days),
    ...conjunctionEvents(location, from, days),
  ]
}

/** The same event, as seen from one location: searched in a narrow window. */
function sameEventAt(page: { type: SkyEvent['type']; slug: string; date: string }, location: SkyLocation): SkyEvent | undefined {
  const from = new Date(utc(page.date).getTime() - 3 * DAY)
  return candidatesAt(location, from, 6).find((e) => e.type === page.type && slugFor(e) === page.slug)
}

let cache: SkyEventPage[] | null = null

/** Every event page in the window, oldest first. Computed once per process. */
export function skyEventPages(): SkyEventPage[] {
  if (cache) return cache
  const from = utc(CATALOGUE_FROM)
  const days = Math.round((utc(CATALOGUE_TO).getTime() - from.getTime()) / DAY)

  const bySlug = new Map<string, SkyEvent>()
  for (const ref of CATALOGUE_REFERENCES) {
    for (const e of candidatesAt(getLocation(ref)!, from, days)) {
      if (!qualifies(e)) continue
      const slug = slugFor(e)
      const prev = bySlug.get(slug)
      // Prefer an entry where the event is actually visible.
      if (!prev || (prev.visibility.state === 'not-visible' && e.visibility.state !== 'not-visible')) bySlug.set(slug, e)
    }
  }

  const pages: SkyEventPage[] = []
  for (const [slug, e] of bySlug) {
    const delhi = sameEventAt({ type: e.type, slug, date: e.date }, getLocation('delhi')!)
    const rep = delhi && delhi.visibility.state !== 'not-visible' ? delhi : e
    const page: SkyEventPage = { slug, id: e.id, type: e.type, date: e.date, year: Number(e.date.slice(0, 4)), event: rep, ...words(rep) }
    // Judged by the same rows the page shows, after the daylight check, so a
    // page can never say "seen from 0 places".
    if (visibilityByCity(page).every((r) => r.state === 'not-visible')) continue
    pages.push(page)
  }
  cache = pages.sort((a, b) => a.date.localeCompare(b.date))
  return cache
}

export function getSkyEventPage(slug: string): SkyEventPage | undefined {
  return skyEventPages().find((p) => p.slug === slug)
}

const istTime = (d: Date) =>
  d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true })

function altAz(body: Body, at: Date, location: SkyLocation) {
  const ob = observerFor(location)
  const eq = Equator(body, at, ob, true, true)
  return Horizon(at, ob, eq.ra, eq.dec, 'normal')
}

const shiftDate = (iso: string, days: number) =>
  new Date(utc(iso).getTime() + days * DAY).toISOString().slice(0, 10)

/**
 * A pairing is "visible" to the engine whenever both bodies are above the
 * horizon at closest approach, even at 8:30 in the morning. Nobody sees
 * Jupiter in daylight, so when closest approach falls in daylight we look at
 * the twilight on either side instead and report the nearer one where both
 * bodies are at least 5° up.
 */
function conjunctionInDarkness(e: SkyEvent, location: SkyLocation): Pick<CityVisibility, 'state' | 'detail' | 'when'> | null {
  if (altAz(Body.Sun, e.peak, location).altitude < -6) return null
  const [aName, , bName] = e.name.split(' ')
  const a = Body[aName as keyof typeof Body]
  const b = Body[bName as keyof typeof Body]
  const options = [
    { at: twilight(location, shiftDate(e.date, -1)).civilEnd, when: 'after dusk the evening before' },
    { at: twilight(location, shiftDate(e.date, -1)).civilStart, when: 'before dawn that morning' },
    { at: twilight(location, e.date).civilEnd, when: 'after dusk that evening' },
    { at: twilight(location, e.date).civilStart, when: 'before dawn the next morning' },
  ]
    .filter((o): o is { at: Date; when: string } => Boolean(o.at))
    .map((o) => ({ ...o, a: altAz(a, o.at, location), b: altAz(b, o.at, location) }))
    .filter((o) => Math.min(o.a.altitude, o.b.altitude) >= 5)
    .sort((x, y) => Math.abs(x.at.getTime() - e.peak.getTime()) - Math.abs(y.at.getTime() - e.peak.getTime()))
  const best = options[0]
  if (!best) {
    return {
      state: 'not-visible',
      detail: `Closest at ${istTime(e.peak)} IST, in daylight, and the pair is too low in the twilight on either side to see from ${location.name}.`,
    }
  }
  return {
    state: 'visible',
    when: best.at,
    detail: `Closest at ${istTime(e.peak)} IST, in daylight. Look ${best.when}: about ${Math.round(Math.min(best.a.altitude, best.b.altitude))}° up in the ${compass(best.a.azimuth)}.`,
  }
}

/** Visibility of one event from every location, grouped as LOCATIONS lists them. */
export function visibilityByCity(page: SkyEventPage): CityVisibility[] {
  return LOCATIONS.map((location) => visibilityAt(page, location))
}

const atCache = new Map<string, CityVisibility>()

/** How one event looks from one place. Cached: city pages ask for the same pairs. */
export function visibilityAt(page: SkyEventPage, location: SkyLocation): CityVisibility {
  const key = `${page.slug}|${location.slug}`
  const hit = atCache.get(key)
  if (hit) return hit
  const v = visibilityAtUncached(page, location)
  atCache.set(key, v)
  return v
}

function visibilityAtUncached(page: SkyEventPage, location: SkyLocation): CityVisibility {
  const event = sameEventAt(page, location)
  if (!event) {
    return {
      location,
      state: 'not-visible' as const,
      detail:
        page.type === 'ECLIPSE' && page.slug.startsWith('solar')
          ? `The Moon does not cover any part of the Sun as seen from ${location.name}.`
          : `Not above the horizon from ${location.name} at the time that matters.`,
    }
  }
  if (event.type === 'CONJUNCTION') {
    const dark = conjunctionInDarkness(event, location)
    if (dark) return { location, event, ...dark }
  }
  const s = event.visibility.state
  return {
    location,
    event,
    state: s === 'visible' || s === 'partial' ? s : 'not-visible',
    detail: event.visibility.detail,
  }
}

/** Moonlight on the peak night, from Delhi, for meteor pages. */
export function moonOnPeakNight(page: SkyEventPage) {
  return nightFor(getLocation('delhi')!, page.date).moon
}

export function showerOf(page: SkyEventPage) {
  return page.type === 'METEOR_SHOWER' ? showerFor(page.event) : undefined
}

export { prettyDate }
