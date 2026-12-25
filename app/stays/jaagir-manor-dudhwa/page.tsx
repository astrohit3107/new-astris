import type { Metadata } from 'next'
import Link from 'next/link'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { BookButton, DarkNights, FaqList, faqJsonLd, PhotoFigure } from '@/components/jaagir/parts'
import { COSMIC_CANOPY, HOTEL_INFO, JAAGIR_UPDATED, PHOTOS, rupees, STAY_FAQS, STAY_PATH, STORY_PATH } from '@/lib/jaagir-data'
import { absoluteUrl, SITE, SITE_URL } from '@/lib/site-config'

export const revalidate = 86400

const TITLE = 'Jaagir Manor, Dudhwa: Safari Stay with Stargazing'
const DESCRIPTION =
  'Jaagir Manor beside Dudhwa National Park: villas, safaris and the Cosmic Canopy astronomy sessions, with prices, best nights and how to book.'
const OG = '/partners/jaagir/og-stay.jpg'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: STAY_PATH },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: STAY_PATH,
    siteName: SITE.name,
    locale: SITE.locale,
    images: [{ url: OG, width: 1200, height: 630, alt: 'A thatched wooden villa on stilts at dusk at Jaagir Manor' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG] },
}

const url = absoluteUrl(STAY_PATH)
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: 'en-IN',
      dateModified: JAAGIR_UPDATED,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      publisher: { '@id': `${SITE_URL}/#organization` },
      mainEntity: { '@id': `${url}#hotel` },
    },
    {
      '@type': 'Hotel',
      '@id': `${url}#hotel`,
      name: HOTEL_INFO.name,
      url: HOTEL_INFO.url,
      image: absoluteUrl(PHOTOS.milkyWay.src),
      telephone: HOTEL_INFO.phone,
      email: HOTEL_INFO.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: HOTEL_INFO.street,
        addressLocality: HOTEL_INFO.town,
        addressRegion: HOTEL_INFO.state,
        addressCountry: 'IN',
      },
      geo: { '@type': 'GeoCoordinates', latitude: HOTEL_INFO.latitude, longitude: HOTEL_INFO.longitude },
      makesOffer: COSMIC_CANOPY.map((s) => ({
        '@type': 'Offer',
        price: s.price,
        priceCurrency: 'INR',
        itemOffered: {
          '@type': 'Service',
          name: `The Cosmic Canopy: ${s.name}`,
          serviceType: 'Guided stargazing',
          description: s.detail,
          provider: { '@id': `${url}#hotel` },
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumbs`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Jaagir Manor, Dudhwa', item: url },
      ],
    },
    faqJsonLd(url, STAY_FAQS),
  ],
}

const STAY = [
  ['Rooms and villas', 'Nine suites and six villas. Some rooms date from the 1940s; the SeleQtions Villas are wooden, thatched and built on stilts, and the Brick Villa has a canopy bed under a high domed ceiling.'],
  ['Safaris and birds', 'Guided safaris with the hotel’s naturalists, birding walks around the grounds and a drive through the farmland at dusk.'],
  ['Food', 'Farm produce at the Jaagir Pavillion, drinks at the Safari Club, dinner up on the machaan for up to four, and meals in the jungle.'],
  ['Time off', 'An outdoor pool among the orchards, sundowners, a small library, and rooms set aside for guests with dogs.'],
] as const

const H2 = 'font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-4xl'

export default function JaagirStayPage() {
  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />

      <main>
        <header className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:px-8 lg:pb-24">
          <div>
            <h1 className="font-display text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
              Jaagir Manor, Dudhwa
            </h1>
            <p className="mt-5 text-pretty text-lg leading-[1.7] text-foreground/75 sm:text-xl">
              Safaris by day, stars by night. An old hunting lodge beside Dudhwa National Park, with its own resident astronomer.
            </p>
            <p className="mt-5 border-l-2 border-accent pl-4 text-pretty text-[16px] leading-[1.65] text-foreground/75">
              Astris Space is proud to be Jaagir Manor’s astronomy curation partner. Jaagir hosts the sessions; we helped shape them.{' '}
              <Link href={STORY_PATH} className="font-semibold text-foreground underline underline-offset-4 hover:text-accent">Read the story</Link>
            </p>
            <div className="mt-8"><BookButton from="stay-top" /></div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/60">
              Opens Jaagir’s offer for stays of three nights or more, breakfast included. For a shorter stay, call the hotel on {HOTEL_INFO.phone}.
            </p>
          </div>
          <figure>
            <img
              src={PHOTOS.milkyWay.src}
              alt={PHOTOS.milkyWay.alt}
              width={PHOTOS.milkyWay.width}
              height={PHOTOS.milkyWay.height}
              fetchPriority="high"
              className="w-full rounded-xl border border-border object-cover"
            />
            <figcaption className="mt-3 text-sm text-foreground/60">{PHOTOS.milkyWay.caption} <span className="text-foreground/50">{PHOTOS.milkyWay.credit}</span></figcaption>
          </figure>
        </header>

        {/* Always dark: this is the part of the stay that happens at night. */}
        <section className="dark bg-[var(--av-deep)] text-foreground">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
              <div>
                <h2 className={H2}>The Cosmic Canopy</h2>
                <p className="mt-4 max-w-xl text-pretty text-[17px] leading-[1.7] text-foreground/75">
                  Jaagir’s own astronomy programme, led by resident astronomer Mudit Verma. Choose one of three sessions.
                </p>
                <ul className="mt-8 divide-y divide-border border-y border-border">
                  {COSMIC_CANOPY.map((s) => (
                    <li key={s.name} className="py-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h3 className="text-xl font-semibold text-foreground">{s.name}</h3>
                        <p className="text-[17px] tabular-nums text-foreground">
                          <span className="font-semibold text-[var(--av-gold)]">{rupees(s.price)}</span>{' '}
                          <span className="text-sm text-foreground/70">{s.per}</span>
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-foreground/65">{s.duration}</p>
                      <p className="mt-3 max-w-xl text-pretty text-[16px] leading-[1.65] text-foreground/75">{s.detail}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm leading-relaxed text-foreground/60">
                  Prices from Jaagir Manor’s menu, December 2026. Sessions are booked and paid for at the hotel; confirm the price and any taxes when you book.
                </p>
              </div>
              <PhotoFigure photo={PHOTOS.mudit} />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h2 className={H2}>The rest of the stay</h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {STAY.map(([k, v]) => (
              <div key={k}>
                <dt className="text-lg font-semibold text-foreground">{k}</dt>
                <dd className="mt-2 text-pretty text-[16px] leading-[1.7] text-foreground/70">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {[PHOTOS.safari, PHOTOS.brickVilla, PHOTOS.dining, PHOTOS.pool].map((p) => (
              <PhotoFigure key={p.src} photo={p} ratio="aspect-[3/2]" />
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-foreground/[0.02]">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <h2 className={H2}>The darkest nights</h2>
              <p className="mt-4 max-w-lg text-pretty text-[17px] leading-[1.7] text-foreground/75">
                The sky here is about 35 times darker than central Delhi’s. It is at its best in the three nights either side of a new Moon.{' '}
                <Link href={STORY_PATH} className="underline underline-offset-4 hover:text-accent">See the sky data</Link>
              </p>
              <div className="mt-8"><BookButton from="stay-dates" /></div>
            </div>
            <DarkNights />
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h2 className={H2}>Before you book</h2>
          <div className="mt-8"><FaqList faqs={STAY_FAQS} /></div>
          <div className="mt-10"><BookButton from="stay-end" /></div>
          <p className="mt-6 text-sm leading-relaxed text-foreground/60">
            {HOTEL_INFO.name}, {HOTEL_INFO.street}, {HOTEL_INFO.town}, {HOTEL_INFO.district}, {HOTEL_INFO.state}. Phone {HOTEL_INFO.phone}, email{' '}
            <span className="break-all">{HOTEL_INFO.email}</span>. Hotel photos belong to Jaagir Manor and IHCL SeleQtions.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
