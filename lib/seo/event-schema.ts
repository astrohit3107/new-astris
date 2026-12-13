/**
 * Event structured data for the bookable trip dates (Sambhar Saturdays, and
 * any hand-scheduled departure in lib/astroventure-data.ts).
 *
 * Built only from data the page itself shows: the real dates from
 * weekendSlots() or the events list, the destination's own place and photo,
 * and prices from the same tables the booking form charges. Nothing here is
 * invented: no start times (we only state dates), no ratings, no performers.
 */
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site-config'
import { SAMBHAR_RATES } from '@/lib/sambhar-booking'
import type { Destination, SlotEvent } from '@/lib/astroventure-data'

const ORG_ID = `${SITE_URL}/#organization`

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Per-person price range for a destination, from what the booking flow charges. */
function priceRange(dest: Destination): { low: number; high: number; count: number } | null {
  if (dest.slug === 'sambhar-lake' && SAMBHAR_RATES.length) {
    const perPerson = SAMBHAR_RATES.map((r) => (r.perPerson ? r.amount : r.amount / (r.occupancy ?? 1)))
    return { low: Math.min(...perPerson), high: Math.max(...perPerson), count: SAMBHAR_RATES.length }
  }
  if (dest.pricing?.length) {
    const amounts = dest.pricing.map((p) => p.amount)
    return { low: Math.min(...amounts), high: Math.max(...amounts), count: amounts.length }
  }
  return null
}

export function slotEventJsonLd(e: SlotEvent, dest: Destination, pageUrl: string) {
  const price = priceRange(dest)
  const availability =
    e.status === 'soldout' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock'
  return {
    '@type': 'Event',
    '@id': `${pageUrl}#event-${e.id}`,
    name: `${e.batchName}: stargazing at ${dest.name}`,
    description: dest.tagline,
    startDate: e.date,
    endDate: e.endDate ?? addDays(e.date, e.nights),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: [absoluteUrl(dest.heroImage)],
    url: pageUrl,
    location: {
      '@type': 'Place',
      name: dest.name,
      address: {
        '@type': 'PostalAddress',
        addressLocality: dest.name,
        addressRegion: dest.region ?? dest.valley,
        addressCountry: 'IN',
      },
    },
    organizer: { '@type': 'Organization', '@id': ORG_ID, name: SITE.name, url: SITE_URL },
    offers: price
      ? {
          '@type': 'AggregateOffer',
          lowPrice: price.low,
          highPrice: price.high,
          offerCount: price.count,
          priceCurrency: 'INR',
          availability,
          url: `${pageUrl}#book`,
        }
      : { '@type': 'Offer', availability, url: `${pageUrl}#book` },
  }
}
