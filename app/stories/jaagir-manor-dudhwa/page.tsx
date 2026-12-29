import type { Metadata } from 'next'
import Link from 'next/link'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { CtaPair } from '@/components/program/ui'
import { BookButton, FaqList, faqJsonLd, PhotoFigure, SkyTable } from '@/components/jaagir/parts'
import { BOOK_NOTE, HOTEL_INFO, JAAGIR_UPDATED, PHOTOS, STAY_PATH, STORY_FAQS, STORY_PATH } from '@/lib/jaagir-data'
import { absoluteUrl, ENQUIRY, SITE, SITE_URL } from '@/lib/site-config'
import { personRef, TEAM, teamPath } from '@/lib/team'

const TITLE = 'Stargazing in Dudhwa: The Jaagir Manor Story'
const DESCRIPTION =
  'How an old hunting lodge beside Dudhwa National Park learned to look up: the deer in Orion, how dark the sky is, and who runs the telescope at Jaagir Manor.'
const H1 = 'The deer rose first'
const OG = '/partners/jaagir/og-story.jpg'
const PUBLISHED = '2026-12-25'
const author = TEAM['rohit-agrawal']

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: STORY_PATH },
  openGraph: {
    type: 'article',
    title: TITLE,
    description: DESCRIPTION,
    url: STORY_PATH,
    siteName: SITE.name,
    locale: SITE.locale,
    publishedTime: PUBLISHED,
    modifiedTime: JAAGIR_UPDATED,
    images: [{ url: OG, width: 1200, height: 630, alt: PHOTOS.starField.alt }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG] },
}

const url = absoluteUrl(STORY_PATH)
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: `${H1}: how Jaagir Manor built its astronomy evenings`,
      description: DESCRIPTION,
      url,
      mainEntityOfPage: url,
      inLanguage: 'en-IN',
      datePublished: PUBLISHED,
      dateModified: JAAGIR_UPDATED,
      image: [absoluteUrl(OG), absoluteUrl(PHOTOS.starField.src)],
      isPartOf: { '@id': `${SITE_URL}/#website` },
      publisher: { '@id': `${SITE_URL}/#organization` },
      author: personRef(author),
      about: { '@type': 'Hotel', '@id': `${absoluteUrl(STAY_PATH)}#hotel`, name: HOTEL_INFO.name, url: HOTEL_INFO.url },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumbs`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'The Jaagir Manor story', item: url },
      ],
    },
    faqJsonLd(url, STORY_FAQS),
  ],
}

const H2 = 'font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground'
const TEXT = 'text-pretty text-[18px] leading-[1.75] text-foreground/80'

export default function JaagirStoryPage() {
  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />

      <main>
        <article>
          {/* Dark in both themes, because the photograph is a night sky. It is shown
              whole, not cropped: the opening paragraphs name stars from top to bottom. */}
          <header className="bg-black">
            <div className="mx-auto grid max-w-6xl items-end gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-8">
              <div className="lg:pb-10">
                <h1 className="font-display text-[2.6rem] font-semibold leading-[1.06] tracking-[-0.02em] text-white sm:text-6xl">
                  {H1}
                </h1>
                <p className="mt-6 max-w-xl text-pretty text-lg leading-[1.65] text-white/85 sm:text-xl">
                  How an old hunting lodge beside Dudhwa National Park learned to look up.
                </p>
                <p className="mt-8 text-sm text-white/75">
                  By{' '}
                  <Link href={teamPath(author.slug)} rel="author" className="font-semibold text-white underline-offset-4 hover:underline">
                    {author.name}
                  </Link>
                  , {author.role} ·{' '}
                  <time dateTime={PUBLISHED}>25 December 2026</time>
                </p>
              </div>
              <figure>
                <img
                  src={PHOTOS.starField.src}
                  alt={PHOTOS.starField.alt}
                  width={PHOTOS.starField.width}
                  height={PHOTOS.starField.height}
                  fetchPriority="high"
                  className="w-full rounded-xl"
                />
                <figcaption className="mt-3 text-sm leading-relaxed text-white/70">
                  {PHOTOS.starField.caption} {PHOTOS.starField.credit}
                </figcaption>
              </figure>
            </div>
          </header>

          <div className="space-y-14 px-4 py-16 sm:space-y-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-5 text-pretty text-[19px] leading-[1.7] text-foreground/85">
              <p>
                On 9 November 2026, the night of the new Moon, somebody at Jaagir Manor pointed a phone at the eastern sky
                and caught a deer.
              </p>
              <p>
                You may know these stars as Orion, the hunter. In India the small knot at his head is Mrigashira, the deer’s
                head, and Sirius, which follows it up the sky, is the deer hunter. In the photograph the deer is already
                clear of the trees. The hunter has not risen yet.
              </p>
              <p>
                It suits the place. Jaagir Manor was a hunting lodge in the 1940s. The forest beside it is now Dudhwa National
                Park, and guests set out hoping only to see a tiger. After dinner, though, the other half of the wild was
                coming out overhead, and the people at Jaagir wanted that to be part of the stay too.
              </p>
            </div>

            <section className="mx-auto max-w-4xl">
              <div className="mx-auto max-w-2xl">
                <h2 className={H2}>Ninety stars, or two thousand</h2>
                <p className={`mt-4 ${TEXT}`}>
                  On a clear night with no Moon, the sky over central Delhi hides all but about ninety stars. The sky over
                  Jaagir is about 35 times darker, and there you can see roughly two thousand, with the Milky Way running
                  between them.
                </p>
              </div>
              <div className="mt-8"><SkyTable /></div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                Star counts are our own estimate from these values, for a person with good eyesight and an open horizon.
              </p>
            </section>

            <section className="mx-auto max-w-2xl">
              <h2 className={H2}>Their nights, our groundwork</h2>
              <p className={`mt-4 ${TEXT}`}>
                The programme is called the Cosmic Canopy. Astris handled the equipment, the installation, the staff training
                and the session design, and then we stepped back. Jaagir hosts every session itself, led by its resident
                astronomer, Mudit Verma. We are proud to be their astronomy curation partner.
              </p>
            </section>

            <PhotoFigure photo={PHOTOS.mudit} className="mx-auto max-w-3xl" />

            <section className="mx-auto max-w-2xl">
              <h2 className={H2}>One star to ask for</h2>
              <p className={`mt-4 ${TEXT}`}>
                If you come between January and May, ask Mudit for Magha, the star the West calls Regulus. It is about 79 light
                years away, so the light you see this winter left it around 1947, when the lodge was new. It arrives at a place
                built for hunting and finds people standing quietly in the dark, looking up.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
                <BookButton from="story-end" label="Book a stay at Jaagir" />
                <Link href={STAY_PATH} className="font-semibold text-foreground underline decoration-accent underline-offset-4 hover:text-accent">
                  See the sessions, prices and rooms
                </Link>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-foreground/60">{BOOK_NOTE}</p>
            </section>

            <section className="mx-auto max-w-2xl">
              <h2 className={H2}>Common questions</h2>
              <div className="mt-6"><FaqList faqs={STORY_FAQS} /></div>
              <p className="mt-6 text-sm leading-relaxed text-foreground/60">
                Sources: rising times worked out for Jaagir Manor with the astronomy-engine library. Star names from the{' '}
                <a href="https://kosha.sanskrit.today/word/sa/मृगव्याध" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Monier-Williams Sanskrit dictionary</a>
                {' '}and{' '}
                <a href="https://en.wikipedia.org/wiki/Mrigashira" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Mrigashira</a>.
              </p>
            </section>
          </div>
        </article>

        <section className="border-t border-border bg-foreground/[0.02]">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:px-0">
            <h2 className="text-balance text-2xl font-semibold leading-tight text-foreground sm:text-3xl">Is there a dark sky over your property?</h2>
            <p className="mt-4 text-pretty text-[17px] leading-[1.7] text-foreground/70">
              Jaagir had the sky, the space and the will to use both. If that sounds like your hotel or resort, AstroTrain
              is how we do the rest: equipment, installation, training and sessions your own team can run.
            </p>
            <div className="mt-8">
              <CtaPair
                primary={{ label: 'See how AstroTrain works', href: '/astrotrain' }}
                secondary={{ label: 'Tell us about your property', href: ENQUIRY.astrotrain.whatsapp, external: true }}
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
