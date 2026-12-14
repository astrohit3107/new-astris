/**
 * "Tonight" for one place, in the small shape the embeddable widget and the
 * widget builder need. Everything comes from the same engine as the
 * stargazing calendar; nothing here is forecast or guessed.
 */
import { skyEventPages } from './sky-events'
import { eventsFor } from './events'
import { nightFor, twilight } from './night'
import type { SkyLocation } from './observer'

export interface TonightSummary {
  isoDate: string
  location: SkyLocation
  sunset: Date | null
  darkFrom: Date | null
  darkTo: Date | null
  darknessMinutes: number | null
  moon: { phase: string; illumination: number; rise: Date | null; set: Date | null; upFractionOfDark: number | null }
  /** Naked-eye planets that clear 10° while it is dark. */
  planets: { name: string; from: Date | null; to: Date | null; direction: string | null; altitude: number | null }[]
  next: { name: string; date: string; href: string | null } | null
}

const istDate = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

/**
 * Which night "tonight" is. Before sunrise it is still the night that began
 * yesterday evening; from sunrise on it is the night ahead.
 */
export function tonightDate(location: SkyLocation, now = new Date()): string {
  const today = istDate(now)
  const yesterday = istDate(new Date(now.getTime() - 86400_000))
  const sunrise = twilight(location, yesterday).sunrise
  return sunrise && now < sunrise ? yesterday : today
}

export function tonightFor(location: SkyLocation, now = new Date()): TonightSummary {
  const isoDate = tonightDate(location, now)
  const n = nightFor(location, isoDate)
  const pages = skyEventPages()
  const pageOf = (e: { type: string; date: string }) =>
    pages.find((p) => p.type === e.type && Math.abs(Date.parse(p.date) - Date.parse(e.date)) <= 86400_000)
  // Pairings are only offered when they have a page: the engine judges them at
  // closest approach, which can fall in daylight, and the pages correct that.
  const upcoming = eventsFor(location, now, 60).find(
    (e) =>
      (e.visibility.state === 'visible' || e.visibility.state === 'partial') &&
      (['METEOR_SHOWER', 'ECLIPSE', 'OPPOSITION'].includes(e.type) || (e.type === 'CONJUNCTION' && Boolean(pageOf(e)))),
  )
  const page = upcoming ? pageOf(upcoming) : undefined

  return {
    isoDate,
    location,
    sunset: n.twilight.sunset,
    darkFrom: n.twilight.astronomicalEnd,
    darkTo: n.twilight.astronomicalStart,
    darknessMinutes: n.twilight.darknessMinutes,
    moon: {
      phase: n.moon.phaseName,
      illumination: n.moon.illumination,
      rise: n.moon.rise,
      set: n.moon.set,
      upFractionOfDark: n.moon.upFractionOfDark,
    },
    planets: n.planets
      .filter((p) => p.visible && !p.telescopeOnly)
      .map((p) => ({ name: p.name, from: p.bestFrom, to: p.bestTo, direction: p.direction, altitude: p.maxAltitudeInDark })),
    next: upcoming ? { name: upcoming.name, date: upcoming.date, href: page ? `/sky-events/${page.slug}` : null } : null,
  }
}

export const istTime = (d: Date | null) =>
  d ? d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }) : null
