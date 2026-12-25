import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { CtaPair } from '@/components/program/ui'
import { BookButton, DarkNights, FaqList, faqJsonLd, PhotoFigure, SkyTable } from '@/components/jaagir/parts'
import { HOTEL_INFO, JAAGIR_UPDATED, PHOTOS, STAY_PATH, STORY_FAQS, STORY_PATH } from '@/lib/jaagir-data'
import { absoluteUrl, ENQUIRY, SITE, SITE_URL } from '@/lib/site-config'
import { personRef, TEAM, teamPath } from '@/lib/team'

/** The list of moonless nights moves on, so rebuild once a day. */
export const revalidate = 86400

const TITLE = 'Stargazing in Dudhwa: The Jaagir Manor Story'
const DESCRIPTION =
  'How Jaagir Manor, an old hunting lodge beside Dudhwa National Park, built its own astronomy evenings, with sky data and the part Astris Space played.'
const H1 = 'After the tigers, the stars'
const OG = '/partners/jaagir/og-story.jpg'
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
    publishedTime: JAAGIR_UPDATED,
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
      datePublished: JAAGIR_UPDATED,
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

const FACTS = [
  ['Property', 'Jaagir Manor, Dudhwa, an IHCL SeleQtions hotel'],
  ['Programme', 'The Cosmic Canopy, hosted and run by Jaagir Manor'],
  ['Resident astronomer', 'Mudit Verma'],
  ['What Astris did', 'Equipment, installation, staff training and session design'],
] as const

function Chapter({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-2xl">
      <h2 className="font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground">{title}</h2>
      <div className="mt-5 space-y-5 text-pretty text-[18px] leading-[1.75] text-foreground/80">{children}</div>
    </section>
  )
}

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
                  <span className="block">After the tigers,</span> the stars
                </h1>
                <p className="mt-6 max-w-xl text-pretty text-lg leading-[1.65] text-white/85 sm:text-xl">
                  How Jaagir Manor, an old hunting lodge beside Dudhwa National Park, built astronomy evenings of its own.
                </p>
                <p className="mt-8 text-sm text-white/75">
                  By{' '}
                  <Link href={teamPath(author.slug)} rel="author" className="font-semibold text-white underline-offset-4 hover:underline">
                    {author.name}
                  </Link>
                  , {author.role} ·{' '}
                  <time dateTime={JAAGIR_UPDATED}>25 December 2026</time>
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

          <div className="space-y-16 px-4 py-16 sm:space-y-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-5 text-pretty text-[20px] leading-[1.7] text-foreground/85">
              <p>
                At one minute past ten on 9 November 2026, the night of the new Moon, a phone was pointed east over the
                trees at Jaagir Manor.
              </p>
              <p>
                The photograph at the top of this page is what it caught. The tight cluster near the top is the Pleiades. The
                orange star below it is Aldebaran, the eye of the Bull. Lower down, Orion is rising on his side, and the soft
                smudge just right of his belt is a cloud of gas where new stars are being born.
              </p>
              <p>There was no telescope involved. Dudhwa’s sky had been doing this every clear winter night, long before anyone set out chairs for it.</p>
            </div>

            <dl className="mx-auto grid max-w-4xl gap-x-10 gap-y-6 rounded-xl border border-border bg-foreground/[0.02] p-6 sm:grid-cols-2 sm:p-8">
              {FACTS.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-foreground/60">{k}</dt>
                  <dd className="mt-1 text-[17px] font-medium leading-snug text-foreground">{v}</dd>
                </div>
              ))}
            </dl>

            <Chapter title="A lodge that already knew how to wait">
              <p>
                Jaagir Manor began as a hunting lodge about eighty years ago. Today it is a small hotel in IHCL’s SeleQtions
                collection, set among orchards and farmland near Palia Kalan, with the forest close by. People come for
                the tigers, the rhinos and the birds.
              </p>
              <p>
                Anyone who has sat in a safari jeep knows the discipline. You stop talking. You let your eyes settle. You
                accept that the forest will show you something when it is ready. A telescope asks for exactly the same
                patience, and guests here had been practising it all day.
              </p>
            </Chapter>

            <section className="mx-auto max-w-4xl">
              <div className="mx-auto max-w-2xl">
                <h2 className="font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground">How dark is it, really?</h2>
                <p className="mt-5 text-pretty text-[18px] leading-[1.75] text-foreground/80">
                  Every resort says its stars are bright, so here are numbers. The sky over Jaagir is about 35 times
                  darker than the sky over central Delhi, and about 21 times darker than central Lucknow. Deeper inside
                  the park it is darker still. On a clear night without the Moon, that is dark enough to see the Milky Way.
                </p>
              </div>
              <div className="mt-8"><SkyTable /></div>
            </section>

            <PhotoFigure photo={PHOTOS.starTrails} className="mx-auto max-w-2xl" />

            <Chapter title="One owner’s idea">
              <p>
                Many properties have a sky like this and never mention it. The evening ends at dinner and the lights stay
                on. Kamaljit Singh, the owner of Jaagir Manor, wanted the night to be part of the stay.
              </p>
              <p>
                The hotel’s own menu says it best: “Where wildlife meets the cosmos.” By day you track the tiger through
                the sal trees. By night you step out under what Jaagir calls the original wilderness, the stars.
              </p>
              <p>That programme is his vision. Our part was to help build it.</p>
            </Chapter>

            <PhotoFigure photo={PHOTOS.redLight} className="mx-auto max-w-4xl" />

            <Chapter title="Our part, and theirs">
              <p>
                Astris Space is Jaagir Manor’s astronomy curation partner, and we are proud of that. It meant four pieces
                of work. We chose the equipment. We installed it. We trained the staff who would use it. And we designed the sessions,
                from what to show first to how long each one should run.
              </p>
              <p>
                Then we stepped back. Jaagir hosts every session itself. The person beside you at the telescope is
                Mudit Verma, the hotel’s resident astronomer. When a guest leaves
                talking about Saturn or the Orion Nebula, that evening belongs to Mudit and the Jaagir team.
              </p>
            </Chapter>

            <PhotoFigure photo={PHOTOS.mudit} className="mx-auto max-w-3xl" />

            <Chapter title="The Cosmic Canopy">
              <p>
                Jaagir calls its programme the Cosmic Canopy, and it comes in three forms. The Sky Tour is a 45-minute
                first meeting with the night. The Junior Navigator hands the telescope to children under 16. The Deep Space
                Explorist is an hour and a half for people who look up once and lose track of time.
              </p>
              <p>
                <Link href={STAY_PATH} className="font-semibold text-foreground underline decoration-accent underline-offset-4 hover:text-accent">
                  See the sessions, prices and rooms at Jaagir Manor
                </Link>
              </p>
            </Chapter>

            <section className="mx-auto max-w-2xl">
              <h2 className="font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground">When to go</h2>
              <p className="mt-5 text-pretty text-[18px] leading-[1.75] text-foreground/80">
                Pick your dates by the Moon. These are the next four dark windows, three nights either side of each new Moon.
                Cloud, and mist in winter, can still have the last word.
              </p>
              <div className="mt-6"><DarkNights /></div>
              <div className="mt-8"><BookButton from="story-dates" label="Book a stay at Jaagir" /></div>
            </section>

            <section className="mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground">Common questions</h2>
              <div className="mt-6"><FaqList faqs={STORY_FAQS} /></div>
            </section>
          </div>
        </article>

        <section className="border-t border-border bg-foreground/[0.02]">
          <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:px-0">
            <h2 className="text-balance text-2xl font-semibold leading-tight text-foreground sm:text-3xl">Is there a dark sky over your property?</h2>
            <p className="mt-4 text-pretty text-[17px] leading-[1.7] text-foreground/70">
              Jaagir had the sky, the space and an owner who wanted to use both. If that sounds like your hotel or resort, AstroTrain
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
