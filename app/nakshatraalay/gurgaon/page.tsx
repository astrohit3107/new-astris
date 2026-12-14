import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, MessageCircle, Moon, Users } from 'lucide-react'

import { SITE_URL, CONTACT, LEGAL_ENTITY, REGISTERED_OFFICE_LINE } from '@/lib/site-config'
import ExperienceCard from '@/components/nakshatraalay/experience-card'
import {
  NAKSHATRAALAY,
  NAKSHATRAALAY_OPENING,
  experiences,
  everydayExperiences,
  specialExperiences,
  MAPS,
  stayTypes,
  formatINR,
  fromPrice,
  EXPERIENCE_KIND_LABEL,
  bookHref,
  BOOKING_OPENS_ON,
  groupHref,
} from '@/lib/nakshatraalay-data'
import { moonPhase } from '@/lib/moon-phase'
import NakshatraalayNav from '@/components/nakshatraalay/nav'

/**
 * Nakshatraalay Gurgaon — the destination page.
 *
 * The page is honest about its own state: while the property is `announced`
 * rather than `open`, the primary action is the First Light list, and every
 * booking action opens WhatsApp with context rather than a checkout that does
 * not exist yet.
 */

const PATH = '/nakshatraalay/gurgaon'
const TITLE = 'Nakshatraalay: Opening in Delhi NCR, February 2027'
const DESCRIPTION =
  'Nakshatraalay, the Astris Space astronomy venue, opens in Delhi NCR in February 2027 with night sky workshops, astronomy workshops and kids\u2019 workshops for families and couples.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  keywords: [
    'stargazing near Delhi',
    'astronomy experience Delhi NCR',
    'astrophotography workshop Delhi',
    'telescope experience Delhi NCR',
    'weekend getaway near Delhi',
    'astronomy stay near Delhi',
  ],
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    siteName: 'Astris Space',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

/** Recomputed on each request so the Moon is current, not build-time. */
export const dynamic = 'force-dynamic'

export default function NakshatraalayGurgaonPage() {
  const isOpen = NAKSHATRAALAY.status === 'open'
  const moon = moonPhase()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristAttraction',
        name: NAKSHATRAALAY.name,
        description: DESCRIPTION,
        url: `${SITE_URL}${PATH}`,
        touristType: 'Families, couples and children interested in astronomy',
        telephone: CONTACT.phone,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Astris Space', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: NAKSHATRAALAY.name, item: `${SITE_URL}${PATH}` },
        ],
      },
    ],
  }

  return (
    <main className="dark min-h-screen bg-[#05060a] text-white">
      <NakshatraalayNav backHref="/" backLabel="Astris Space" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero ----------------------------------------------------------- */}
      <section className="relative flex min-h-[92svh] items-end overflow-hidden px-5 pb-16 pt-36 sm:px-6">
        {/* Real photography behind the hero, with a gradient heavy enough that
            the headline keeps its contrast over the bright galactic core. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src="/nakshatraalay/hero-milkyway.jpg"
            alt=""
            className="animate-slow-drift h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05060a]/70 via-[#05060a]/75 to-[#05060a]" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_0%,rgba(5,6,10,0.55)_70%,#05060a_100%)]" />
        </div>
        <div className="relative mx-auto w-full max-w-5xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-white/45">
            {NAKSHATRAALAY.brand} · {NAKSHATRAALAY_OPENING.line}
          </p>
          <h1 className="font-display mt-5 text-balance text-5xl font-light leading-[1.03] tracking-tight sm:text-7xl">
            Leave the city.
            <span className="block text-white/55">Look into the universe.</span>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-white/65">
            {NAKSHATRAALAY.intro}
          </p>
          {/* Where and when, said plainly above the fold, before anyone reads
              about a workshop they cannot book yet. */}
          <p className="mt-6 inline-flex max-w-xl items-start gap-2 rounded-2xl border border-[var(--av-gold)]/30 bg-[var(--av-gold)]/[0.07] px-4 py-3 text-sm text-white/80">
            <span className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--av-gold)]" />
            Our new site opens in {NAKSHATRAALAY_OPENING.area} in {NAKSHATRAALAY_OPENING.month}. Bookings
            open nearer the date. Until then, stargaze with us at Sambhar Lake every Saturday.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/experiences"
              className="rounded-full bg-white px-7 py-3.5 text-center text-sm font-semibold text-black transition hover:bg-[var(--av-gold)]"
            >
              Explore experiences
            </Link>
            {isOpen ? (
              <a
                href={bookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold transition hover:border-white/50"
              >
                <MessageCircle size={16} /> Book your night
              </a>
            ) : (
              <Link
                href="/first-light"
                className="rounded-full border border-white/25 px-7 py-3.5 text-center text-sm font-semibold transition hover:border-white/50"
              >
                Tell me when it opens
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Tonight -------------------------------------------------------- */}
      <section className="border-t border-white/10 px-5 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-light sm:text-3xl">
              The Moon tonight
            </h2>
            <p className="text-xs text-white/40">Calculated for tonight</p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-6">
              <span className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/45">
                <Moon size={13} className="text-[var(--av-gold)]" /> Phase
              </span>
              <p className="font-display mt-2 text-2xl font-light">{moon.name}</p>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-6">
              <span className="text-[11px] uppercase tracking-wider text-white/45">Illuminated</span>
              <p className="font-display mt-2 text-2xl font-light">
                {Math.round(moon.illumination * 100)}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-6">
              <span className="text-[11px] uppercase tracking-wider text-white/45">Best for</span>
              <p className="font-display mt-2 text-2xl font-light">
                {moon.illumination < 0.35 ? 'Deep sky' : 'The Moon itself'}
              </p>
            </div>
          </div>

          <Link
            href="/stargazing-calendar/gurgaon"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--av-gold)] hover:underline"
          >
            See the best nights to come <ArrowRight size={14} />
          </Link>

          <p className="mt-5 max-w-2xl text-xs leading-relaxed text-white/35">
            Moon phase is calculated, not forecast. What you actually see on the night also depends
            on cloud and haze — astronomy never comes with a guarantee, and we won&rsquo;t pretend
            otherwise.
          </p>
        </div>
      </section>

      {/* Opening -------------------------------------------------------- */}
      {!isOpen && (
        <section id="opening" className="scroll-mt-16 border-t border-white/10 px-5 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-5xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--av-gold)]">
              {NAKSHATRAALAY_OPENING.month} · {NAKSHATRAALAY_OPENING.area}
            </p>
            <h2 className="font-display mt-4 text-3xl font-light sm:text-4xl">What opens in February</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
              Workshops for {NAKSHATRAALAY_OPENING.audience}, run by the Astris educators who teach in
              schools and at Sambhar Lake. We will share the exact location and dates when bookings open.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {NAKSHATRAALAY_OPENING.workshops.map((w) => (
                <div key={w.name} className="rounded-2xl border border-white/12 bg-white/[0.03] p-6">
                  <h3 className="font-display text-xl font-semibold">{w.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{w.detail}</p>
                </div>
              ))}
            </div>
            <Link
              href="/first-light"
              className="mt-10 inline-block rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[var(--av-gold)]"
            >
              Tell me when bookings open
            </Link>
          </div>
        </section>
      )}

      {/* Experiences, stays and prices: shown only once the venue is open. */}
      {isOpen && (<>
      {/* Experiences ---------------------------------------------------- */}
      <section id="experiences" className="scroll-mt-16 border-t border-white/10 px-5 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-light sm:text-4xl">Book any night</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
            No fixed dates and nothing to wait for — pick a night from{' '}
            {new Date(BOOKING_OPENS_ON).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}{' '}
            onwards and book it.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {everydayExperiences.map((exp) => (
              <ExperienceCard key={exp.slug} experience={exp} />
            ))}
          </div>

          <div className="mt-20">
            <h2 className="font-display text-3xl font-light sm:text-4xl">
              Special experiences &amp; workshops
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">
              Longer, more deliberate programmes — built around what the sky is actually doing, not
              a fixed script.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {specialExperiences.map((exp) => (
                <ExperienceCard key={exp.slug} experience={exp} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stay ----------------------------------------------------------- */}
      <section id="stays" className="scroll-mt-16 border-t border-white/10 px-5 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-light sm:text-4xl">Stay under the stars</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {stayTypes.map((stay) => (
              <div key={stay.name} className="rounded-2xl border border-white/12 bg-white/[0.03] p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold">{stay.name}</h3>
                  <span className="text-xs text-white/45">{stay.countLabel}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{stay.description}</p>
              </div>
            ))}
          </div>
          {/* Pricing — one row per experience, cheapest way in */}
          <div className="mt-12">
            <h3 className="font-display text-xl font-semibold">What a night costs</h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
              Every price includes the astronomy experience and your stay — these are not room
              rates with the night sold separately.
            </p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/12">
              {experiences.map((exp, i) => (
                <Link
                  key={exp.slug}
                  href={`/experiences/${exp.slug}`}
                  className={`group flex items-center justify-between gap-5 bg-white/[0.02] px-5 py-4 transition-colors hover:bg-white/[0.06] ${
                    i > 0 ? 'border-t border-white/10' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{exp.title}</p>
                    <p className="mt-0.5 text-xs text-white/45">{exp.durationLabel}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {exp.priceTiers.map((tier) => (
                      <p key={tier.label} className="text-sm text-white/70">
                        <span className="font-semibold text-white">{formatINR(tier.amount)}</span>
                        <span className="ml-1.5 text-xs text-white/40">
                          {tier.perPerson ? 'pp' : 'total'} · {tier.label}
                        </span>
                      </p>
                    ))}
                  </div>
                </Link>
              ))}
            </div>

            <p className="mt-4 text-xs text-white/35">
              Availability is confirmed by message — we don&rsquo;t show live seat counts.
            </p>
          </div>
        </div>
      </section>
      </>)}

      {/* Groups --------------------------------------------------------- */}
      <section className="border-t border-white/10 px-5 py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-[var(--av-gold)]/25 bg-[var(--av-gold)]/[0.05] p-8 sm:p-10">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--av-gold)]">
              <Users size={14} /> Groups, colleges & schools
            </span>
            <h2 className="font-display mt-4 text-balance text-2xl font-light sm:text-3xl">
              Bring your class, team or society under the stars.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
              Dedicated group nights for schools, colleges, astronomy and photography societies, and
              company teams — with the telescopes and the guiding built around your group.
            </p>
            <a
              href={groupHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--av-gold)] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              <MessageCircle size={16} /> Plan a group experience
            </a>
          </div>
        </div>
      </section>

      {/* Close ---------------------------------------------------------- */}
      <section className="border-t border-white/10 px-5 py-24 text-center sm:px-6">
        <div className="mx-auto max-w-xl">
          <h2 className="font-display text-balance text-3xl font-light sm:text-4xl">
            {NAKSHATRAALAY.tagline}
          </h2>
          {isOpen ? (
            <a
              href={bookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[var(--av-gold)]"
            >
              <MessageCircle size={16} /> Book your night
            </a>
          ) : (
            <Link
              href="/first-light"
              className="mt-8 inline-block rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-[var(--av-gold)]"
            >
              Tell me when bookings open
            </Link>
          )}
        </div>
      </section>

      {/* Booking terms — reachable from the destination page, not buried. */}
      <footer className="border-t border-white/10 px-5 py-10 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/40">
          <Link className="hover:text-white/70" href="/cancellation-policy">
            Cancellation &amp; refunds
          </Link>
          <Link className="hover:text-white/70" href="/rescheduling-policy">
            Rescheduling
          </Link>
          <Link className="hover:text-white/70" href="/privacy-policy">
            Privacy
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-5xl text-center text-[11px] text-white/30">
          Nakshatraalay is operated by {LEGAL_ENTITY}, trading as Astris Space. Registered
          office: {REGISTERED_OFFICE_LINE}.
        </p>
      </footer>
    </main>
  )
}
