import type { Metadata } from 'next'
import Link from 'next/link'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { Eyebrow } from '@/components/program/ui'
import WidgetBuilder from '@/components/tools/widget-builder'
import { LOCATIONS } from '@/lib/astronomy/observer'
import { SITE_URL, absoluteUrl } from '@/lib/site-config'

/**
 * /tools/tonight-sky-widget: a free widget for schools, resorts, clubs and
 * blogs. Each embed carries a plain credit link to the place's stargazing
 * calendar, outside the iframe, which is the only part that counts as a link.
 */
const PATH = '/tools/tonight-sky-widget'
const TITLE = "Free Tonight's Sky Widget for Your Website"
const DESCRIPTION = `Add tonight's sky to your school, resort or club website: dark hours, the Moon, planets and the next sky event, for ${LOCATIONS.length} places in India. Free, updated hourly.`

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Astris Space` },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, siteName: 'Astris Space' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const USES = [
  { who: 'Schools', what: 'Put it on the science or astronomy club page so students know what to look for when they get home.' },
  { who: 'Resorts and homestays', what: 'Show guests whether tonight is a good night to step outside after dinner.' },
  { who: 'Clubs and societies', what: 'Keep members up to date on dark hours, the Moon and the next meteor shower without updating the page yourself.' },
]

export default function WidgetToolPage() {
  const places = LOCATIONS.map(({ slug, name, region }) => ({ slug, name, region }))
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${absoluteUrl(PATH)}#app`,
        name: "Tonight's Sky widget",
        url: absoluteUrl(PATH),
        description: DESCRIPTION,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: "Tonight's Sky widget", item: absoluteUrl(PATH) },
        ],
      },
    ],
  }

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <header className="border-b border-border">
          <div className="mx-auto max-w-5xl px-4 pb-14 pt-16 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
            <Eyebrow>Free tool</Eyebrow>
            <h1 className="font-display mt-5 text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
              Tonight&rsquo;s sky, on your website
            </h1>
            <p className="mt-6 max-w-3xl text-pretty text-lg leading-[1.7] text-foreground/70">
              A small panel that shows when it gets fully dark, what the Moon is doing, which planets are up and the next
              meteor shower or eclipse, for any of {LOCATIONS.length} places in India. It updates itself every hour from
              the same calculations as our{' '}
              <Link href="/stargazing-calendar" className="font-semibold text-foreground underline-offset-4 hover:underline">
                stargazing calendar
              </Link>
              . It is free, and there is nothing to sign up for.
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <WidgetBuilder places={places} origin={SITE_URL} initial="delhi" />

          <section aria-labelledby="who-h" className="mt-20">
            <h2 id="who-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">Who it is for</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {USES.map((u) => (
                <div key={u.who} className="rounded-2xl border border-border p-5">
                  <h3 className="font-semibold text-foreground">{u.who}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/65">{u.what}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="how-h" className="mt-16 max-w-3xl">
            <h2 id="how-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">How the numbers are worked out</h2>
            <p className="mt-4 text-pretty leading-relaxed text-foreground/75">
              &ldquo;Fully dark&rdquo; is astronomical darkness, when the Sun is more than 18° below the horizon. Planets are
              listed when they climb above 10° during that time; Uranus and Neptune are left out because they need a
              telescope. Nothing here is a weather forecast, so check the clouds before you head out. The full method is on
              the{' '}
              <Link href="/stargazing-calendar/methodology" className="font-semibold text-foreground underline-offset-4 hover:underline">
                methodology page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
