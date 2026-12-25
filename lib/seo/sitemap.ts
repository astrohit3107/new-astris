/**
 * ============================================================================
 *  SITEMAP SOURCES + XML BUILDER
 * ============================================================================
 *  The sitemap is segmented so the commercial layer and the SEO layer can be
 *  monitored separately in Search Console. That separation is the whole point:
 *  "are the guides being indexed?" becomes a question you can answer from the
 *  Sitemaps report instead of inferring it from a single mixed list.
 *
 *    /sitemap.xml              → index, references the three below
 *    /sitemap-pages.xml        → the existing commercial pages
 *    /sitemap-experiences.xml  → destinations and experience detail pages
 *    /sitemap-guides.xml       → the SEO acquisition layer
 *
 *  RULES enforced here: canonical origin only (never a *.vercel.app host),
 *  no archived destinations, no /api routes, no redirect targets, and no
 *  noindex URLs. Everything listed returns 200 and is self-canonical.
 * ========================================================================== */

import { SKY_EVENTS_RELEASED, skyEventPages } from '@/lib/astronomy/sky-events'
import { SITE_URL } from '@/lib/site-config'
import { activeDestinations } from '@/lib/astroventure-data'
import { experiences as nakshatraalayExperiences, NAKSHATRAALAY } from '@/lib/nakshatraalay-data'
import { guides } from '@/lib/seo/registry'
import { HINDI_RELEASED, hindiGuides } from '@/lib/seo/hindi'
import { LOCATIONS } from '@/lib/astronomy/observer'
import { JAAGIR_UPDATED, STAY_PATH, STORY_PATH } from '@/lib/jaagir-data'

export interface SitemapEntry {
  path: string
  lastModified: string
  changeFrequency:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never'
  priority: number
}

/**
 * LASTMOD MUST BE TRUE.
 *
 * Until 14 Dec 2026 every commercial page reported the build time as its
 * lastmod, so each deploy claimed the whole site had changed and Google learnt
 * to ignore our dates. Each entry now carries the date its content last
 * changed in a way a reader would notice. When you change a page's content,
 * change its date here (the sitemap tests check every entry has one).
 *
 * The one exception is the stargazing calendar: its pages show the coming
 * nights, so their content really does change every day. They carry the
 * build date.
 */
/** Today in India (IST, UTC+5:30), which is the date the business works in. */
export const istDate = (now = Date.now()) => new Date(now + 330 * 60_000).toISOString().slice(0, 10)
const BUILD_DATE = istDate()

type Entry = Omit<SitemapEntry, 'lastModified'> & { updated: string }

const withDate = (e: Entry): SitemapEntry => ({
  path: e.path,
  priority: e.priority,
  changeFrequency: e.changeFrequency,
  lastModified: e.updated,
})

/* ------------------------------------------------------------ commercial */
export function pageEntries(): SitemapEntry[] {
  const entries: Entry[] = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly', updated: '2026-12-25' },
    { path: '/schools', priority: 0.9, changeFrequency: 'monthly', updated: '2026-12-14' },
    { path: '/astroed', priority: 0.9, changeFrequency: 'monthly', updated: '2026-10-25' },
    { path: '/astronomy-club', priority: 0.9, changeFrequency: 'monthly', updated: '2026-10-26' },
    { path: '/astrotrain', priority: 0.9, changeFrequency: 'monthly', updated: '2026-12-25' },
    { path: STORY_PATH, priority: 0.7, changeFrequency: 'monthly', updated: JAAGIR_UPDATED },
    { path: STAY_PATH, priority: 0.7, changeFrequency: 'monthly', updated: JAAGIR_UPDATED },
    { path: '/astroventure-nights', priority: 0.9, changeFrequency: 'weekly', updated: '2026-12-14' },
    { path: '/astroventure-astrophotography', priority: 0.8, changeFrequency: 'monthly', updated: '2026-08-30' },
    { path: '/delhi-deep-sky-astrophotography-workshop', priority: 0.8, changeFrequency: 'monthly', updated: '2026-08-30' },
    { path: '/stargazing-calendar', priority: 0.9, changeFrequency: 'daily', updated: BUILD_DATE },
    { path: '/stargazing-calendar/methodology', priority: 0.4, changeFrequency: 'yearly', updated: '2026-09-22' },
    { path: '/groups', priority: 0.7, changeFrequency: 'monthly', updated: '2026-12-14' },
    // Holding page while the venue relocates; it is still the brand's page.
    { path: '/nakshatraalay/gurgaon', priority: 0.7, changeFrequency: 'weekly', updated: '2026-12-14' },
    { path: '/experiences', priority: 0.6, changeFrequency: 'monthly', updated: '2026-11-17' },
    { path: '/guides', priority: 0.8, changeFrequency: 'weekly', updated: '2026-12-14' },
    { path: '/about', priority: 0.6, changeFrequency: 'monthly', updated: '2026-12-14' },
    { path: '/tools/tonight-sky-widget', priority: 0.6, changeFrequency: 'monthly', updated: '2026-12-14' },
    { path: '/team/rohit-agrawal', priority: 0.5, changeFrequency: 'monthly', updated: '2026-12-14' },
    { path: '/team/harshwardhan-patil', priority: 0.5, changeFrequency: 'monthly', updated: '2026-12-14' },
    // Site-wide booking terms. Cashfree requires these to be publicly
    // reachable, and a guest paying online must be able to find them.
    { path: '/cancellation-policy', priority: 0.3, changeFrequency: 'yearly', updated: '2026-11-17' },
    { path: '/rescheduling-policy', priority: 0.3, changeFrequency: 'yearly', updated: '2026-11-17' },
    { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly', updated: '2026-12-25' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly', updated: '2026-11-17' },
    { path: '/contact', priority: 0.4, changeFrequency: 'yearly', updated: '2026-11-17' },
    // Left out on purpose:
    //   /first-light            notify-me form, noindex (duplicates the venue page)
    //   /sky-calendar           301 to /stargazing-calendar/gurgaon
    //   /world-space-week-2026  the competition has closed; back in once it
    //                           shows the results
  ]
  return entries.map(withDate)
}

/**
 * Calendars that stay reachable but are not submitted. Tijara was a retreat we
 * retired on 17 Nov 2026; its calendar mainly drew visitors looking for it.
 */
const UNSUBMITTED_CALENDARS = new Set(['tijara'])

/* ----------------------------------------------------------- experiences */
export function experienceEntries(): SitemapEntry[] {
  const entries: Entry[] = [
    // Archived destinations stay reachable but are never submitted for indexing.
    ...activeDestinations.map((d) => ({
      path: `/astroventure-nights/${d.slug}`,
      priority: 0.8,
      changeFrequency: 'weekly' as const,
      updated: '2026-11-17',
    })),
    // One calendar page per observing site. Each is genuinely different —
    // darkness length, moon altitude and event visibility are computed from
    // that site's own coordinates — so these are not doorway pages.
    ...LOCATIONS.filter((l) => !UNSUBMITTED_CALENDARS.has(l.slug)).map((l) => ({
      path: `/stargazing-calendar/${l.slug}`,
      priority: 0.6,
      changeFrequency: 'weekly' as const,
      updated: BUILD_DATE,
    })),
    // Nakshatraalay's experiences are only submitted while they can be booked.
    ...(NAKSHATRAALAY.bookingsOpen
      ? nakshatraalayExperiences.map((e) => ({
          path: `/experiences/${e.slug}`,
          priority: 0.7,
          changeFrequency: 'monthly' as const,
          updated: '2026-11-17',
        }))
      : []),
  ]
  return entries.map(withDate)
}

/* ---------------------------------------------------------------- guides */
export function guideEntries(): SitemapEntry[] {
  return [...guidePageEntries(), ...hindiEntries(), ...skyEventEntries()]
}

/** Hindi guides, dated when they were published. */
function hindiEntries(): SitemapEntry[] {
  return hindiGuides.map((g) => ({
    path: `/${g.slug}`,
    priority: g.isHub ? 0.7 : 0.6,
    changeFrequency: 'monthly' as const,
    lastModified: HINDI_RELEASED,
  }))
}

/**
 * Sky event pages. Only events from 45 days ago to about six months ahead are
 * submitted; the rest stay reachable from /sky-events. lastmod is the date the
 * pages were published: the astronomy on them never changes.
 */
function skyEventEntries(): SitemapEntry[] {
  const from = new Date(Date.parse(`${BUILD_DATE}T00:00:00Z`) - 45 * 86400_000).toISOString().slice(0, 10)
  const to = new Date(Date.parse(`${BUILD_DATE}T00:00:00Z`) + 200 * 86400_000).toISOString().slice(0, 10)
  return [
    { path: '/sky-events', priority: 0.8, changeFrequency: 'weekly' as const, lastModified: SKY_EVENTS_RELEASED },
    ...skyEventPages()
      .filter((p) => p.date >= from && p.date <= to)
      .map((p) => ({
        path: `/sky-events/${p.slug}`,
        priority: 0.6,
        changeFrequency: 'monthly' as const,
        lastModified: SKY_EVENTS_RELEASED,
      })),
  ]
}

function guidePageEntries(): SitemapEntry[] {
  return guides.map((g) => ({
    path: `/${g.slug}`,
    // Hubs carry slightly more weight than their supporting pages.
    priority: g.isHub ? 0.8 : 0.7,
    changeFrequency: 'monthly' as const,
    // The guide's own review date, not the build date — so a rebuild that
    // changed nothing does not claim every guide was updated.
    lastModified: g.updated,
  }))
}

/* ------------------------------------------------------------------- XML */

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>'

/** A <urlset> document. */
export function urlsetXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n` +
        `    <loc>${SITE_URL}${e.path}</loc>\n` +
        `    <lastmod>${e.lastModified}</lastmod>\n` +
        `    <changefreq>${e.changeFrequency}</changefreq>\n` +
        `    <priority>${e.priority.toFixed(1)}</priority>\n` +
        `  </url>`,
    )
    .join('\n')

  return `${XML_HEADER}\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** A <sitemapindex> document. */
export function sitemapIndexXml(paths: string[]): string {
  // Each segment's lastmod is the newest date inside it, not the build time.
  const newest = (entries: SitemapEntry[]) =>
    entries.map((e) => e.lastModified).sort().at(-1) ?? BUILD_DATE
  const segmentDate: Record<string, string> = {
    '/sitemap-pages.xml': newest(pageEntries()),
    '/sitemap-experiences.xml': newest(experienceEntries()),
    '/sitemap-guides.xml': newest(guideEntries()),
  }
  const items = paths
    .map(
      (p) =>
        `  <sitemap>\n    <loc>${SITE_URL}${p}</loc>\n    <lastmod>${segmentDate[p] ?? BUILD_DATE}</lastmod>\n  </sitemap>`,
    )
    .join('\n')

  return `${XML_HEADER}\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`
}

export const XML_RESPONSE_HEADERS = {
  'Content-Type': 'application/xml; charset=utf-8',
} as const

/** The three segment sitemaps referenced by the index. */
export const SITEMAP_SEGMENTS = [
  '/sitemap-pages.xml',
  '/sitemap-experiences.xml',
  '/sitemap-guides.xml',
] as const
