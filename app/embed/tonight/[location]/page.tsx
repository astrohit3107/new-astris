import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LOCATIONS, getLocation } from '@/lib/astronomy/observer'
import { istTime, tonightFor } from '@/lib/astronomy/tonight'
import { prettyDate } from '@/lib/astronomy/sky-events'
import { SITE_URL } from '@/lib/site-config'

/**
 * /embed/tonight/[location]: the widget other sites put in an iframe.
 *
 * Bare on purpose (no header, footer or popups) and never indexed: the page
 * people should find in search is /stargazing-calendar/[location], which the
 * snippet's credit link points to. Rebuilt every hour so "tonight" rolls over.
 * next.config.mjs allows framing and adds noindex for /embed/*.
 */
export const revalidate = 3600
export const dynamicParams = false

export function generateStaticParams() {
  return LOCATIONS.map((l) => ({ location: l.slug }))
}

type Params = { location: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { location } = await params
  const l = getLocation(location)
  return {
    title: l ? `Tonight's sky over ${l.name}` : 'Tonight’s sky',
    robots: { index: false, follow: true },
  }
}

const hours = (m: number | null) => (m ? `${Math.floor(m / 60)}h ${m % 60}m` : 'none')

export default async function TonightEmbed({ params }: { params: Promise<Params> }) {
  const { location } = await params
  const l = getLocation(location)
  if (!l) notFound()
  const t = tonightFor(l)
  const calendar = `${SITE_URL}/stargazing-calendar/${l.slug}?utm_source=widget`
  const moonUp = t.moon.upFractionOfDark ?? 0

  return (
    <div className="dark min-h-screen bg-[#070a12] p-4 font-sans text-white">
      <div className="mx-auto max-w-[360px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d8b36a]">Tonight&rsquo;s sky</p>
        <h1 className="mt-1 text-lg font-semibold leading-tight">{l.name}</h1>
        <p className="text-xs text-white/50">Night of {prettyDate(t.isoDate)}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-white/[0.05] p-3">
            <dt className="text-[10px] uppercase tracking-wider text-white/45">Fully dark</dt>
            <dd className="mt-1 font-semibold">
              {t.darkFrom && t.darkTo ? `${istTime(t.darkFrom)} to ${istTime(t.darkTo)}` : 'Not tonight'}
            </dd>
            <dd className="text-[11px] text-white/45">{hours(t.darknessMinutes)} of true darkness</dd>
          </div>
          <div className="rounded-xl bg-white/[0.05] p-3">
            <dt className="text-[10px] uppercase tracking-wider text-white/45">Moon</dt>
            <dd className="mt-1 font-semibold">{t.moon.phase}</dd>
            <dd className="text-[11px] text-white/45">
              {Math.round(t.moon.illumination)}% lit
              {moonUp < 0.05 ? ', down while dark' : moonUp > 0.95 ? ', up all night' : `, up ${Math.round(moonUp * 100)}% of the dark`}
            </dd>
          </div>
        </dl>

        <div className="mt-3 rounded-xl bg-white/[0.05] p-3">
          <p className="text-[10px] uppercase tracking-wider text-white/45">Planets to see</p>
          {t.planets.length ? (
            <ul className="mt-1.5 space-y-1 text-sm">
              {t.planets.map((p) => (
                <li key={p.name} className="flex justify-between gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-right text-xs text-white/60">
                    {istTime(p.from)} to {istTime(p.to)}
                    {p.direction ? `, ${p.direction}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-white/60">No bright planets above 10° while it is dark.</p>
          )}
        </div>

        {t.next && (
          <div className="mt-3 rounded-xl bg-white/[0.05] p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Coming up</p>
            {t.next.href ? (
              <a href={`${SITE_URL}${t.next.href}?utm_source=widget`} target="_blank" rel="noopener" className="mt-1 block text-sm font-semibold hover:underline">
                {t.next.name}
              </a>
            ) : (
              <p className="mt-1 text-sm font-semibold">{t.next.name}</p>
            )}
            <p className="text-xs text-white/50">{prettyDate(t.next.date)}</p>
          </div>
        )}

        <p className="mt-4 flex items-center justify-between text-[11px] text-white/40">
          <span>Times in IST. Calculated, not forecast: check the clouds.</span>
        </p>
        <a href={calendar} target="_blank" rel="noopener" className="mt-1 block text-[11px] font-semibold text-[#d8b36a] hover:underline">
          Full calendar from Astris Space &rarr;
        </a>
      </div>
    </div>
  )
}
