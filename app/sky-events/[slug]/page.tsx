import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { Eyebrow, CtaPair, Rule } from '@/components/program/ui'
import {
  SKY_EVENTS_RELEASED,
  getSkyEventPage,
  moonOnPeakNight,
  prettyDate,
  showerOf,
  skyEventPages,
  visibilityByCity,
  type CityVisibility,
  type SkyEventPage,
} from '@/lib/astronomy/sky-events'
import { SITE_URL, absoluteUrl } from '@/lib/site-config'
import { TEAM, personRef, teamPath } from '@/lib/team'

/**
 * /sky-events/[slug] — one page per notable sky event, with visibility for
 * every location in the engine. See lib/astronomy/sky-events.ts for which
 * events qualify and why the window is fixed.
 *
 * Rebuilt daily so "this happened" / "coming up" is always right; the
 * astronomy itself is deterministic and never changes.
 */
export const dynamicParams = false
export const revalidate = 86400

export function generateStaticParams() {
  return skyEventPages().map((p) => ({ slug: p.slug }))
}

type Params = { slug: string }

const AUTHOR = TEAM['rohit-agrawal']

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const p = getSkyEventPage(slug)
  if (!p) return {}
  const path = `/sky-events/${p.slug}`
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      title: p.title,
      description: p.description,
      url: path,
      siteName: 'Astris Space',
      images: [{ url: `/og/sky-events/${p.slug}`, width: 1200, height: 630, alt: p.h1 }],
    },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [`/og/sky-events/${p.slug}`] },
  }
}

const IST = (d: Date) =>
  d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true })

const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

function weekday(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' })
}

/** Meteor rows carry an hourly rate in the engine's description. */
function meteorRate(v: CityVisibility): string | null {
  const m = v.event?.description.match(/expect nearer (\d+) per hour/)
  return m ? `about ${m[1]} an hour` : null
}

function whenCell(p: SkyEventPage, v: CityVisibility): string {
  if (!v.event || v.state === 'not-visible') return ''
  if (p.type === 'METEOR_SHOWER') return meteorRate(v) ?? `night of ${prettyDate(p.date)}`
  if (p.type === 'OPPOSITION') return 'all night'
  return `${IST(v.when ?? v.event.peak)} IST`
}

const STATE_LABEL: Record<CityVisibility['state'], string> = {
  visible: 'Yes',
  partial: 'Partly',
  'not-visible': 'No',
}

const STATE_CLASS: Record<CityVisibility['state'], string> = {
  visible: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  'not-visible': 'bg-foreground/[0.06] text-foreground/55',
}

function about(p: SkyEventPage): string[] {
  const e = p.event
  switch (p.type) {
    case 'METEOR_SHOWER': {
      const s = showerOf(p)!
      const moon = moonOnPeakNight(p)
      return [
        `The ${s.name} come from debris left by ${s.parent ?? 'an unidentified parent body'}. At their peak, a perfectly dark sky with the radiant overhead would show about ${s.zhr} meteors an hour; that figure is called the ZHR, and real skies always show fewer.`,
        `The radiant is in ${s.radiant.constellation}. The meteors enter the atmosphere at about ${s.velocityKmS} km/s. The shower is active from ${s.activeFrom.day} ${new Date(Date.UTC(2000, s.activeFrom.month - 1)).toLocaleString('en-IN', { month: 'long', timeZone: 'UTC' })} to ${s.activeTo.day} ${new Date(Date.UTC(2000, s.activeTo.month - 1)).toLocaleString('en-IN', { month: 'long', timeZone: 'UTC' })}, with the most meteors on the night of ${prettyDate(p.date)}.`,
        `On the peak night the Moon is ${moon.illumination.toFixed(0)}% lit. ${moon.illumination < 25 ? 'That is little enough moonlight to leave the faint meteors visible.' : moon.illumination < 60 ? 'Its light will hide some of the fainter meteors, so the darkest hours after it sets are the best.' : 'Its light will wash out the fainter meteors; expect mainly the bright ones.'} The rates in the table below already allow for the Moon and for how high the radiant climbs from each place.`,
      ]
    }
    case 'OPPOSITION': {
      const name = e.name.split(' ')[0]
      return [
        `At opposition, ${name} sits on the opposite side of the Earth from the Sun. It rises at sunset, is highest around midnight and sets at sunrise, so it is up all night. It is also at its closest to Earth for this cycle, which makes it as bright and as large in a telescope as it gets.`,
        `${name} shines at magnitude ${e.magnitude?.toFixed(1)} on ${prettyDate(p.date)}, brighter than almost every star. It stays well placed for several weeks either side of this date, so a cloudy night is not the end of it.`,
        e.observingTips ?? '',
      ].filter(Boolean)
    }
    case 'ECLIPSE': {
      const lunar = p.slug.startsWith('lunar')
      const kind = e.name.split(' ')[0].toLowerCase()
      return lunar
        ? [
            `A lunar eclipse happens when the Earth passes between the Sun and the Moon and its shadow falls on the Moon. Anyone who can see the Moon at the time sees the same eclipse, so the only question is whether the Moon is above your horizon.`,
            kind === 'penumbral'
              ? 'This one is penumbral: the Moon passes only through the outer, faint part of the Earth’s shadow. The change is subtle, a slight dusky shading on one side of the Moon, and easy to miss unless you know to look for it.'
              : kind === 'partial'
                ? 'This one is partial: part of the Moon passes through the Earth’s dark central shadow and turns visibly dark, while the rest stays bright.'
                : 'This one is total: the whole Moon passes into the Earth’s central shadow and usually turns a deep red or copper colour.',
            `Greatest eclipse is at ${IST(e.peak)} IST on ${prettyDate(p.date)}. It is safe to watch with the naked eye, and binoculars show the shading well.`,
          ]
        : [
            `A solar eclipse happens when the Moon passes in front of the Sun. Unlike a lunar eclipse, what you see depends on exactly where you stand: the Moon’s shadow is narrow, so the share of the Sun that is covered, and the timing, are different in every city.`,
            `From India this eclipse is partial everywhere, which means the Sun is never fully covered and the sky does not go dark. The table below gives the share of the Sun covered and the time of greatest eclipse for each place.`,
            'Never look at the Sun directly, through binoculars or through a telescope without a certified solar filter over the front. Sunglasses are not enough. A pinhole projector, or a telescope projecting the Sun onto card, is a safe way for a group to watch.',
          ]
    }
    case 'CONJUNCTION': {
      const [a, , b] = e.name.split(' ')
      return [
        `${a} and ${b} come within ${e.separationDeg?.toFixed(1)}° of each other, which is less than twice the width of the full Moon. The two are nowhere near each other in space; they simply line up from where we stand.`,
        `The closest approach is at ${IST(e.peak)} IST on ${prettyDate(p.date)}. Where that time falls in daylight, look on the evening or morning on either side, when the pair is still close.`,
        e.observingTips ?? '',
      ].filter(Boolean)
    }
    default:
      return [e.description]
  }
}

export default async function SkyEventRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const p = getSkyEventPage(slug)
  if (!p) notFound()

  const rows = visibilityByCity(p)
  const seen = rows.filter((r) => r.state !== 'not-visible').length
  const today = todayIST()
  const past = p.date < today
  const all = skyEventPages()
  const next = all.filter((x) => x.date >= today && x.slug !== p.slug).slice(0, 4)
  const url = absoluteUrl(`/sky-events/${p.slug}`)
  const day = weekday(p.date)
  const nearWeekend = ['Friday', 'Saturday', 'Sunday'].includes(day)

  const regions: { region: string; rows: CityVisibility[] }[] = []
  for (const r of rows) {
    const g = regions.find((x) => x.region === r.location.region)
    if (g) g.rows.push(r)
    else regions.push({ region: r.location.region, rows: [r] })
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: p.h1,
        name: p.title,
        description: p.description,
        url,
        mainEntityOfPage: url,
        inLanguage: 'en-IN',
        dateModified: SKY_EVENTS_RELEASED,
        author: personRef(AUTHOR),
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
        image: absoluteUrl(`/og/sky-events/${p.slug}`),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Sky events', item: absoluteUrl('/sky-events') },
          { '@type': 'ListItem', position: 3, name: p.h1, item: url },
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
          <div className="mx-auto max-w-4xl px-4 pb-14 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-foreground/50">
                <li>
                  <Link href="/" className="transition-colors hover:text-foreground">Astris Space</Link>
                </li>
                <li className="flex items-center gap-1.5">
                  <ChevronRight size={12} aria-hidden="true" className="text-foreground/30" />
                  <Link href="/sky-events" className="transition-colors hover:text-foreground">Sky events</Link>
                </li>
                <li className="flex items-center gap-1.5">
                  <ChevronRight size={12} aria-hidden="true" className="text-foreground/30" />
                  <span aria-current="page" className="text-foreground/70">{p.h1}</span>
                </li>
              </ol>
            </nav>

            <div className="mt-8 max-w-3xl">
              <Eyebrow>{past ? 'Past event' : 'Sky event'}</Eyebrow>
              <h1 className="font-display mt-5 text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
                {p.h1}
              </h1>
              <p className="mt-6 text-pretty text-lg leading-[1.7] text-foreground/70 sm:text-xl">
                {past ? 'This happened on' : 'On'} {day}, {prettyDate(p.date)}. Visible, fully or partly, from{' '}
                {seen} of the {rows.length} places in India we calculate the sky for.
              </p>
              <div className="mt-8 flex items-center gap-3 text-sm">
                <img src={AUTHOR.photo} alt="" width={640} height={640} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                <p className="text-foreground/60">
                  By{' '}
                  <Link href={teamPath(AUTHOR.slug)} rel="author" className="font-semibold text-foreground underline-offset-4 hover:underline">
                    {AUTHOR.name}
                  </Link>
                  , {AUTHOR.role} · calculated with{' '}
                  <Link href="/stargazing-calendar/methodology" className="underline-offset-4 hover:underline">our sky engine</Link>
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          {past && next[0] && (
            <p className="mb-10 rounded-2xl border border-border bg-foreground/[0.03] px-5 py-4 text-sm text-foreground/75">
              This event has passed. The next one is{' '}
              <Link href={`/sky-events/${next[0].slug}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
                {next[0].h1}
              </Link>
              .
            </p>
          )}

          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-foreground/50">Date</dt>
              <dd className="mt-2 font-semibold text-foreground">{day}, {prettyDate(p.date)}</dd>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-foreground/50">Seen from</dt>
              <dd className="mt-2 font-semibold text-foreground">{seen} of {rows.length} places</dd>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <dt className="text-xs uppercase tracking-[0.18em] text-foreground/50">You need</dt>
              <dd className="mt-2 text-sm font-semibold text-foreground">{p.equipment}</dd>
            </div>
          </dl>

          <section aria-labelledby="about-h" className="mt-14">
            <h2 id="about-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">What happens</h2>
            <div className="mt-5 space-y-4 text-pretty text-[17px] leading-[1.75] text-foreground/80">
              {about(p).map((t) => (
                <p key={t.slice(0, 40)}>{t}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="cities-h" className="mt-16">
            <h2 id="cities-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">Can you see it from your city?</h2>
            <p className="mt-3 text-sm text-foreground/60">
              Calculated for each place&rsquo;s own latitude and longitude. Times are IST.
              {p.type === 'METEOR_SHOWER' &&
                ' Meteor rates are for a dark sky away from city lights, allowing for moonlight and the height of the radiant. From inside a city expect only a small fraction of them.'}
            </p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-foreground/[0.03] text-xs uppercase tracking-[0.12em] text-foreground/55">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Place</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Visible?</th>
                    <th scope="col" className="px-4 py-3 font-semibold">{p.type === 'METEOR_SHOWER' ? 'Rate, dark sky' : 'When'}</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                {regions.map((g) => (
                  <tbody key={g.region} className="border-t border-border">
                    <tr>
                      <th colSpan={4} scope="colgroup" className="bg-foreground/[0.015] px-4 py-2 text-xs font-semibold text-foreground/50">
                        {g.region}
                      </th>
                    </tr>
                    {g.rows.map((r) => (
                      <tr key={r.location.slug} className="border-t border-border/60 align-top">
                        <td className="px-4 py-3 font-medium text-foreground">
                          <Link href={`/stargazing-calendar/${r.location.slug}`} className="underline-offset-4 hover:underline">
                            {r.location.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATE_CLASS[r.state]}`}>
                            {STATE_LABEL[r.state]}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-foreground/75">{whenCell(p, r)}</td>
                        <td className="px-4 py-3 text-foreground/65">{r.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </section>

          {p.event.observingTips && p.type === 'METEOR_SHOWER' && (
            <section aria-labelledby="how-h" className="mt-16">
              <h2 id="how-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">How to watch</h2>
              <p className="mt-5 text-pretty text-[17px] leading-[1.75] text-foreground/80">{p.event.observingTips}</p>
            </section>
          )}

          <section aria-labelledby="where-h" className="mt-16 rounded-3xl border border-border bg-foreground/[0.02] p-6 sm:p-8">
            <h2 id="where-h" className="text-2xl font-semibold tracking-[-0.01em] text-foreground">Where to watch</h2>
            <p className="mt-4 text-pretty leading-relaxed text-foreground/75">
              {p.needsDarkSky
                ? 'City light hides most meteors: from a city centre you may see one in ten of what a dark site shows. Drive at least two hours away from the nearest large city, away from its glow, and lie back with as much open sky as you can get.'
                : 'A city sky is fine for this one: the Moon and the bright planets shine through light pollution. What matters is a clear view low over the horizon in the right direction, so a rooftop or an open field beats a street lined with buildings.'}{' '}
              {nearWeekend
                ? `It falls on a ${day}, and every Saturday night we run a stargazing session with telescopes at Sambhar Lake in Rajasthan, about four hours from Delhi.`
                : 'If you are near Delhi, our Saturday night sessions at Sambhar Lake in Rajasthan are the easiest way to see a properly dark sky with telescopes and someone to guide you.'}
            </p>
            <div className="mt-6">
              <CtaPair
                primary={{ label: 'Saturday nights at Sambhar Lake', href: '/astroventure-nights/sambhar-lake' }}
                secondary={{ label: 'Dark skies near Delhi', href: '/stargazing/near-delhi' }}
              />
            </div>
          </section>

          {next.length > 0 && (
            <section aria-labelledby="next-h" className="mt-16">
              <h2 id="next-h" className="text-xl font-semibold text-foreground">Coming up in the sky</h2>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {next.map((n) => (
                  <li key={n.slug}>
                    <Link href={`/sky-events/${n.slug}`} className="flex flex-wrap items-baseline justify-between gap-2 py-4 text-foreground/80 transition-colors hover:text-foreground">
                      <span>{n.h1}</span>
                      <span className="text-xs text-foreground/50">{prettyDate(n.date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Rule className="mt-16" />
          <p className="mt-6 text-xs text-foreground/50">
            <Link href="/sky-events" className="underline-offset-4 hover:underline">All sky events</Link> ·{' '}
            <Link href="/stargazing-calendar" className="underline-offset-4 hover:underline">Stargazing calendar</Link> ·{' '}
            <Link href="/stargazing-calendar/methodology" className="underline-offset-4 hover:underline">How we calculate</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
