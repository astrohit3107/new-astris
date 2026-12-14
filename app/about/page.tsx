import type { Metadata } from 'next'
import Link from 'next/link'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { Eyebrow, CtaPair } from '@/components/program/ui'
import { SCHOOLS } from '@/components/partners-marquee'
import { SITE_URL, absoluteUrl, whatsappHref } from '@/lib/site-config'
import { FOUNDERS, ISRO_SPACE_TUTOR, personId, teamPath } from '@/lib/team'

/**
 * /about — who runs Astris Space, what we do, and the record behind it.
 *
 * Built for two readers: a principal or resort manager deciding whether to
 * trust us, and a search engine deciding whether the guides were written by
 * people who do this work. Every claim here can be checked: the founders link
 * to their own profiles, and the ISRO registration links to ISRO's letter.
 * Photos are from Astris sessions (B-roll library), not stock.
 */
const PATH = '/about'
const TITLE = 'About Astris Space | Astronomy Educators in India'
const DESCRIPTION =
  'Astris Space runs astronomy clubs and Space Labs in schools, stargazing nights, astrophotography workshops and resort sky programmes. Meet the founders.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    siteName: 'Astris Space',
    images: [{ url: '/photos/milky-way-over-student-camp.jpg', width: 1600, height: 1205, alt: 'A student group under the Milky Way at a hill camp' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/photos/milky-way-over-student-camp.jpg'] },
}

const WORK = [
  {
    title: 'Schools',
    body: 'A weekly astronomy club, a permanent Space Lab with a year-long curriculum, or a single telescope session on campus.',
    href: '/schools',
  },
  {
    title: 'Stargazing nights',
    body: 'Saturday nights at Sambhar Lake in Rajasthan, and group trips to darker skies in the hills.',
    href: '/astroventure-nights',
  },
  {
    title: 'Astrophotography',
    body: 'Hands-on workshops near Delhi and a six-day expedition in Ladakh, taught at the camera and the telescope.',
    href: '/astroventure-astrophotography',
  },
  {
    title: 'Resorts',
    body: 'Telescopes, training and a guest programme for resorts that want to show their guests the night sky.',
    href: '/astrotrain',
  },
]

const PHOTOS = [
  { src: '/photos/school-solar-observation.jpg', w: 960, h: 1280, alt: 'Students in uniform around a telescope fitted with a solar filter' },
  { src: '/photos/guests-under-the-milky-way.jpg', w: 1200, h: 1600, alt: 'Guests under the Milky Way at a hill-stay stargazing night' },
  { src: '/photos/telescope-setup-school-science-fest.jpg', w: 1200, h: 1600, alt: 'Setting up a telescope at a school science and technology exhibition' },
  { src: '/photos/students-in-space-lab.jpg', w: 1068, h: 514, alt: 'A student group with an Astris educator in a school space lab', wide: true },
  { src: '/photos/saturn-through-astris-telescope.jpg', w: 700, h: 700, alt: 'Saturn through an Astris telescope, photographed at the eyepiece with a phone', square: true },
]

const talkHref = whatsappHref("Hello Astris Space, I'd like to know more about working with you.")

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${absoluteUrl(PATH)}#page`,
        url: absoluteUrl(PATH),
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        mentions: FOUNDERS.map((f) => ({ '@id': personId(f.slug) })),
        primaryImageOfPage: absoluteUrl('/photos/milky-way-over-student-camp.jpg'),
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${absoluteUrl(PATH)}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'About', item: absoluteUrl(PATH) },
        ],
      },
    ],
  }

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden border-b border-border">
          <img
            src="/photos/milky-way-over-student-camp.jpg"
            alt="A student group under the Milky Way at a hill camp"
            width={1600}
            height={1205}
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/50 to-black/85" />
          <div className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6 sm:pb-28 sm:pt-44 lg:px-8">
            <Eyebrow>About Astris Space</Eyebrow>
            <h1 className="font-display mt-5 max-w-3xl text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-white sm:text-6xl">
              We teach astronomy at the telescope
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-[1.7] text-white/80 sm:text-xl">
              Astris Space runs astronomy for schools, stargazing nights, astrophotography workshops and sky
              programmes for resorts. Every session puts people at an eyepiece, under a real sky, with an
              educator who can tell them what they are looking at.
            </p>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-[1.7] text-white/70">
              We were running sessions for years before the company was formally registered as Astris
              SpaceEd LLP in 2024.
            </p>
          </div>
        </section>

        {/* What we do */}
        <section aria-labelledby="work-h" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h2 id="work-h" className="text-balance text-2xl font-semibold tracking-[-0.01em] text-foreground sm:text-3xl">
            What we do
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {WORK.map((w) => (
              <li key={w.title}>
                <Link
                  href={w.href}
                  className="block h-full rounded-2xl border border-border bg-foreground/[0.02] p-6 transition-colors hover:border-foreground/30"
                >
                  <h3 className="text-lg font-semibold text-foreground">{w.title}</h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-foreground/70">{w.body}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Founders */}
        <section aria-labelledby="founders-h" className="border-y border-border bg-foreground/[0.02]">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <h2 id="founders-h" className="text-balance text-2xl font-semibold tracking-[-0.01em] text-foreground sm:text-3xl">
              The founders
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {FOUNDERS.map((f) => (
                <article key={f.slug} className="flex h-full flex-col rounded-3xl border border-border bg-background p-6 sm:p-8">
                  <div className="flex items-center gap-5">
                    <img
                      src={f.photo}
                      alt={f.name}
                      width={640}
                      height={640}
                      loading="lazy"
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">{f.name}</h3>
                      <p className="text-sm text-foreground/60">{f.role}</p>
                    </div>
                  </div>
                  <p className="mt-5 flex-1 text-pretty leading-relaxed text-foreground/75">{f.short}</p>
                  <Link
                    href={teamPath(f.slug)}
                    className="mt-6 text-sm font-semibold text-accent underline-offset-4 hover:underline"
                  >
                    Read {f.name.split(' ')[0]}&rsquo;s profile →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ISRO */}
        <section aria-labelledby="isro-h" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col items-start gap-8 rounded-3xl border border-border p-6 sm:flex-row sm:items-center sm:p-10">
            <img
              src="/partners/isro-logo.webp"
              alt="ISRO, the Indian Space Research Organisation"
              width={500}
              height={473}
              loading="lazy"
              className="h-20 w-auto shrink-0 object-contain"
            />
            <div>
              <h2 id="isro-h" className="text-2xl font-semibold text-foreground">{ISRO_SPACE_TUTOR.title}</h2>
              <p className="mt-3 text-pretty leading-relaxed text-foreground/75">{ISRO_SPACE_TUTOR.summary}</p>
              <a
                href={ISRO_SPACE_TUTOR.letter}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex text-sm font-semibold text-accent underline-offset-4 hover:underline"
              >
                Read ISRO&rsquo;s letter (PDF) ↗
              </a>
            </div>
          </div>
        </section>

        {/* Schools */}
        <section aria-labelledby="schools-h" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <h2 id="schools-h" className="text-balance text-2xl font-semibold tracking-[-0.01em] text-foreground sm:text-3xl">
            Schools whose students we have taught
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {SCHOOLS.map((s) => (
              <li key={s.name} className="flex flex-col items-center gap-3">
                <div className="flex h-24 w-full items-center justify-center rounded-xl bg-white px-4 py-3">
                  <img src={s.src} alt={`${s.name} logo`} loading="lazy" className="max-h-full max-w-full object-contain" />
                </div>
                <span className="text-center text-xs text-foreground/60">{s.name}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Photos */}
        <section aria-labelledby="photos-h" className="border-t border-border">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <h2 id="photos-h" className="text-balance text-2xl font-semibold tracking-[-0.01em] text-foreground sm:text-3xl">
              From our sessions
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
              {PHOTOS.map((p) => (
                <li key={p.src} className={p.wide ? 'col-span-2' : ''}>
                  <figure>
                    <img
                      src={p.src}
                      alt={p.alt}
                      width={p.w}
                      height={p.h}
                      loading="lazy"
                      className={`w-full rounded-2xl object-cover ${p.wide ? 'aspect-[2/1]' : p.square ? 'aspect-square' : 'aspect-[3/4]'}`}
                    />
                    <figcaption className="mt-2 text-xs leading-relaxed text-foreground/55">{p.alt}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-foreground/[0.02]">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <h2 className="text-balance text-2xl font-semibold text-foreground sm:text-3xl">Work with us</h2>
            <p className="mt-3 max-w-2xl text-pretty text-foreground/70">
              Tell us who you are and what you have in mind, and we will reply on WhatsApp.
            </p>
            <div className="mt-8">
              <CtaPair
                primary={{ label: 'Talk to us on WhatsApp', href: talkHref, external: true }}
                secondary={{ label: 'Contact details', href: '/contact' }}
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
