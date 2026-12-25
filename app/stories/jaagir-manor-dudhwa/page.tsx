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
  'How an old hunting lodge beside Dudhwa National Park learned to look up: the deer in Orion, how dark the sky is, and who runs the telescope at Jaagir Manor.'
const H1 = 'The deer rose first'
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
                At one minute past ten on 9 November 2026, the night of the new Moon, somebody at Jaagir Manor pointed a
                phone at the eastern sky and caught a deer.
              </p>
              <p>
                You may know these stars as Orion, the hunter. India has another picture for them. The small knot of stars
                at his head is Mrigashira, the deer’s head. The brilliant star that follows him up the sky, the one we call
                Sirius in English, is Mrigavyadha: the deer hunter. All winter long he chases the deer from one horizon to
                the other. He has never caught it.
              </p>
              <p>
                Look at the photograph again. The deer is clear of the trees. The hunter is missing. At that moment he was
                still below the horizon, and he would not rise for another thirteen minutes or so.
              </p>
              <p>It is a good place to start, because this is a story about a hunting lodge.</p>
            </div>

            <Chapter title="A place built for hunters">
              <p>
                Jaagir Manor dates from the 1940s, when people came to this forest with guns. It stands near Palia Kalan,
                close to the border with Nepal, among orchards and farmland, with the forest close by.
              </p>
              <p>
                Then the forest changed sides. Part of it became a sanctuary for the swamp deer, and in 1977 it became
                Dudhwa National Park. One of the people who fought hardest for that, Billy Arjan Singh, had been a keen
                hunter himself.
              </p>
              <p>
                The lodge changed too. It is a small hotel now, part of IHCL’s SeleQtions collection. Guests still set out
                in the dark before dawn, and they still come back talking about tigers. None of them carries a gun. On the
                ground, as in the sky, the deer got away.
              </p>
            </Chapter>

            <Chapter title="The half of the day nobody used">
              <p>
                At most safari lodges the day ends with dinner. The jeeps are parked, the lights come on, and everybody
                goes in, just as the other half of the wild is coming out overhead.
              </p>
              <p>
                Kamaljit Singh, the owner of Jaagir Manor, wanted the night to be part of the stay. The programme that grew
                from his idea is called the Cosmic Canopy, and the hotel’s own menu explains it better than we could: “By
                day, you track the tiger through the Sal trees. By night, step out under the original wilderness: the
                stars.” At the foot of the page, somebody has drawn Orion.
              </p>
            </Chapter>

            <PhotoFigure photo={PHOTOS.starTrails} className="mx-auto max-w-2xl" />

            <section className="mx-auto max-w-4xl">
              <div className="mx-auto max-w-2xl">
                <h2 className="font-display text-balance text-3xl font-semibold leading-tight tracking-[-0.01em] text-foreground">Ninety stars, or two thousand</h2>
                <div className="mt-5 space-y-5 text-pretty text-[18px] leading-[1.75] text-foreground/80">
                  <p>
                    An idea like that needs a sky that can keep its side of the bargain. Every resort says its stars are
                    bright, so here are the numbers.
                  </p>
                  <p>
                    On a clear night with no Moon, the sky over central Delhi hides all but about ninety stars. The sky over
                    Jaagir is about 35 times darker, and there you can see roughly two thousand, with the Milky Way running
                    between them. Deeper inside the park it is darker still.
                  </p>
                </div>
              </div>
              <div className="mt-8"><SkyTable /></div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                Star counts are our own estimate from these values, for a person with good eyesight and an open horizon.
              </p>
            </section>

            <PhotoFigure photo={PHOTOS.redLight} className="mx-auto max-w-4xl" />

            <Chapter title="Four jobs, and then the door">
              <p>
                Our part came in four pieces. We handled the equipment. We installed it. We trained the staff.
                And we designed the sessions.
              </p>
              <p>
                The telescope has an eight-inch mirror, which gathers about 800 times as much light as your eye. The lamps
                around it are red, because red light lets your eyes stay used to the dark. The rest is patience, and a safari
                lodge has plenty of that. Anyone who has waited in a jeep for a tiger already knows how to do it: stop
                talking, let your eyes settle, and trust that something will come.
              </p>
              <p>
                Then we did the most important part of the job, which was to leave. Jaagir hosts every session itself. The
                person beside you at the telescope is Mudit Verma, the hotel’s resident astronomer, and when a guest goes to
                bed still talking about Saturn, that evening belongs to him and the Jaagir team. We are proud to be their
                astronomy curation partner.
              </p>
            </Chapter>

            <PhotoFigure photo={PHOTOS.mudit} className="mx-auto max-w-3xl" />

            <Chapter title="A light from when the lodge was new">
              <p>
                If you come between January and May, ask Mudit for one star in particular. In India it is Magha, and its sign
                is a royal throne. In the West it is Regulus, the little king, at the heart of the Lion.
              </p>
              <p>
                Magha is about 79 light years away. So the light that reaches Jaagir this winter left the star around 1947.
                India was becoming free. The lodge was new. The forest next door still belonged to the hunters. The light set
                out all the same, and it has been on its way to this lawn ever since.
              </p>
              <p>
                It will have crossed all that distance to a place built for hunting, and found people standing quietly in
                the dark, looking up.
              </p>
              <p>
                <Link href={STAY_PATH} className="font-semibold text-foreground underline decoration-accent underline-offset-4 hover:text-accent">
                  See the Cosmic Canopy sessions, prices and rooms
                </Link>
              </p>
            </Chapter>

            <dl className="mx-auto grid max-w-4xl gap-x-10 gap-y-6 rounded-xl border border-border bg-foreground/[0.02] p-6 sm:grid-cols-2 sm:p-8">
              {FACTS.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-foreground/60">{k}</dt>
                  <dd className="mt-1 text-[17px] font-medium leading-snug text-foreground">{v}</dd>
                </div>
              ))}
            </dl>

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
              <p className="mt-6 text-sm leading-relaxed text-foreground/60">
                Sources: rising times worked out for Jaagir Manor with the astronomy-engine library. Star names from the{' '}
                <a href="https://kosha.sanskrit.today/word/sa/मृगव्याध" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Monier-Williams Sanskrit dictionary</a>
                {' '}and{' '}
                <a href="https://en.wikipedia.org/wiki/Mrigashira" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Mrigashira</a>.
                Park history from{' '}
                <a href="https://en.wikipedia.org/wiki/Dudhwa_National_Park" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Dudhwa National Park</a>
                {' '}and{' '}
                <a href="https://www.outlooktraveller.com/celebrating-people/the-remarkable-story-of-arjan-billy-singh-a-hunter-turned-conservationist" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Outlook Traveller on Billy Arjan Singh</a>.
              </p>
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
