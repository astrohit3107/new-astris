/**
 * ============================================================================
 *  CONVERSION TRACKING
 * ============================================================================
 *  One call records a conversion in both places we measure:
 *    - Vercel Web Analytics (always on, cookieless)
 *    - Google Analytics 4, only when NEXT_PUBLIC_GA_ID is set in Vercel
 *
 *  The event names are fixed below so GA4 reports stay stable. In GA4, mark
 *  `booking_paid` and `generate_lead` as key events (Admin → Events).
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

type Params = Record<string, string | number | boolean>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ''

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
 * Which contact event, if any, a link's href represents. Exported for tests.
 */
export function contactEventFor(href: string): ConversionEvent | null {
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return 'whatsapp_click'
  if (/^tel:/i.test(href)) return 'phone_click'
  if (/^mailto:/i.test(href)) return 'email_click'
  return null
}
