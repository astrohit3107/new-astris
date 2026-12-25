/**
 * ============================================================================
 *  CONVERSION TRACKING
 * ============================================================================
 *  One call records a conversion in both places we measure:
 *    - Vercel Web Analytics (always on, cookieless)
 *    - Google Analytics, through the Google tag below, on production only
 *
 *  The event names are fixed below so Google Analytics reports stay stable.
 *  Once they appear there, mark `booking_paid` and `generate_lead` as key
 *  events (Admin → Events).
 *
 *  Never pass personal data (names, phone numbers, emails) as a parameter.
 * ========================================================================== */

import { track } from '@vercel/analytics'

export type ConversionEvent =
  /** A paid, server-verified booking (Sambhar Lake, Nakshatraalay). */
  | 'booking_paid'
  /** A form that reached us: club demo or quote, trip registration, workshop booking request. */
  | 'generate_lead'
  /** Taps on contact links anywhere on the site. */
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  /** Taps on a partner booking button (/go/<partner>). */
  | 'partner_click'

type Params = Record<string, string | number | boolean>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * The Google tag for astriseducation.in, as Google issued it on 14 Dec 2026.
 * It is public (it appears in every page's source), so it lives here rather
 * than in a Vercel variable. NEXT_PUBLIC_GA_ID overrides it if ever set.
 */
export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GA_ID || 'GTM-KKM296MD'

export function trackConversion(name: ConversionEvent, params: Params = {}): void {
  try {
    track(name, params)
  } catch {
    /* analytics is best-effort */
  }
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, params)
    }
  } catch {
    /* analytics is best-effort */
  }
}

/**
 * Which contact or partner event, if any, a link's href represents. Exported for tests.
 */
export function contactEventFor(href: string): ConversionEvent | null {
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return 'whatsapp_click'
  if (/^tel:/i.test(href)) return 'phone_click'
  if (/^mailto:/i.test(href)) return 'email_click'
  if (/^\/go\//.test(href)) return 'partner_click'
  return null
}
