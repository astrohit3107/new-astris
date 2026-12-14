import type { Metadata } from 'next'
import Link from 'next/link'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { Eyebrow } from '@/components/program/ui'
import { LOCATIONS } from '@/lib/astronomy/observer'
import { CATALOGUE_TO, prettyDate, skyEventPages, visibilityByCity } from '@/lib/astronomy/sky-events'
import { SITE_URL, absoluteUrl } from '@/lib/site-config'

/**
 * /sky-events: every meteor shower, eclipse, opposition and close pairing in
 * the catalogue window, with how many places in India can see each one.
 * Rebuilt daily so the split between coming up and past stays right.
 */
export const revalidate = 86400

const PATH = '/sky-events'
const TITLE = 'Sky Events in India: Meteor Showers, Eclipses, Planets'
const DESCRIPTION = `Meteor showers, eclipses and planets for India through ${prettyDate(CATALOGUE_TO).split(' ').slice(1).join(' ')}, with visibility worked out for ${LOCATIONS.length} cities and dark-sky sites.`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, siteName: 'Astris Space' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const TYPE_LABEL = {
  METEOR_SHOWER: 'Meteor shower',
  OPPOSITION: 'Planet at opposition',
  ECLIPSE: 'Eclipse',
  CONJUNCTION: 'Close pairing',
} as Record<string, string>

export default function SkyEventsIndex() {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const pages = skyEventPages().map((p) => {
    const rows = visibilityByCity(p)
    return { ...p, seen: rows.filter((r) => r.state !== 'not-visible').length, total: rows.length }
  })
  const upcoming = pages.filter((p) => p.date >= today)
  const past = pages.filter((p) => p.date < today).reverse()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${absoluteUrl(PATH)}#page`,
        url: absoluteUrl(PATH),
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'ItemList',
        '@id': `${absoluteUrl(PATH)}#list`,
        itemListElement: upcoming.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.h1,
          url: absoluteUrl(`${PATH}/${p.slug}`),
        })),
      },
    ],
  }

  const List = ({ items }: { items: typeof pages }) => (
    <ul className="mt-6 divide-y divide-border border-y border-border">
      {items.map((p) => (
        <li key={p.slug}>
          <Link
            href={`${PATH}/${p.slug}`}
            className="grid gap-1 py-5 transition-colors hover:bg-foreground/[0.02] sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-6"
          >
            <span className="text-sm text-foreground/55">{prettyDate(p.date)}</span>
            <span>
              <span className="block font-semibold text-foreground">{p.h1}</span>
              <span className="text-xs text-foreground/50">{TYPE_LABEL[p.type] ?? 'Sky event'}</span>
            </span>
            <span className="text-sm text-foreground/60">
              Seen from {p.seen} of {p.total} places
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <header className="border-b border-border">
          <div className="mx-auto max-w-4xl px-4 pb-14 pt-16 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
            <Eyebrow>Sky events</Eyebrow>
            <h1 className="font-display mt-5 text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
              What&rsquo;s coming up in India&rsquo;s night sky
            </h1>
            <p className="mt-6 max-w-3xl text-pretty text-lg leading-[1.7] text-foreground/70">
              Meteor showers, eclipses, planets at their brightest and close pairings of the Moon and planets. For each
              one we work out whether it can be seen from {LOCATIONS.length} cities and dark-sky sites across India, using
              each place&rsquo;s own coordinates. For a night-by-night view of one place, use the{' '}
              <Link href="/stargazing-calendar" className="font-semibold text-foreground underline-offset-4 hover:underline">
                stargazing calendar
              </Link>
              .
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <section aria-labelledby="up-h">
            <h2 id="up-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">Coming up</h2>
            <List items={upcoming} />
          </section>
          {past.length > 0 && (
            <section aria-labelledby="past-h" className="mt-16">
              <h2 id="past-h" className="text-xl font-semibold text-foreground">Already happened</h2>
              <List items={past} />
            </section>
          )}
          <p className="mt-12 text-xs text-foreground/50">
            How these are calculated:{' '}
            <Link href="/stargazing-calendar/methodology" className="underline-offset-4 hover:underline">methodology</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
