import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { guides } from '@/lib/seo/registry'

/**
 * Homepage links into the guides and the stargazing calendar.
 *
 * Added 14 Dec 2026 because Google had not indexed the topic hubs: the only
 * links to them were in the footer. Links from the body of the most-crawled
 * page are the strongest signal we control that these pages matter.
 * Every href here is checked by lib/__tests__/seo-guardrails.test.ts.
 */
export const EXPLORE_LINKS = [
  {
    href: '/stargazing/near-delhi',
    title: 'Stargazing near Delhi',
    detail: 'How far to drive to escape the city’s light, and how dark each place really is.',
  },
  {
    href: '/stargazing-calendar',
    title: 'Stargazing calendar',
    detail: 'The best nights of the coming weeks for 37 places in India, from Moon phase and darkness.',
  },
  {
    href: '/sky-events',
    title: 'Sky events',
    detail: 'Meteor showers, eclipses and planets coming up, and which Indian cities can see each one.',
  },
  {
    href: '/tools/tonight-sky-widget',
    title: 'Tonight\u2019s sky widget',
    detail: 'A free panel for your school or resort website: dark hours, the Moon and planets, updated hourly.',
  },
  {
    href: '/stargazing',
    title: 'Stargazing in India',
    detail: 'Where to go, when to go, and what you can see, including from inside a city.',
  },
  {
    href: '/astrophotography',
    title: 'Astrophotography',
    detail: 'From a first tripod frame to deep-sky imaging under a light-polluted sky.',
  },
  {
    href: '/astronomy-club-for-schools',
    title: 'Astronomy club for schools',
    detail: 'How a weekly club works, how to start one, and guides for 13 cities.',
  },
  {
    href: '/astronomy-education',
    title: 'Astronomy education',
    detail: 'Space labs, telescope programmes and space-science curriculum for schools.',
  },
  {
    href: '/resort-astronomy',
    title: 'Resort and hotel astronomy',
    detail: 'Turning a dark sky above a property into a guest experience your team can run.',
  },
] as const

export default function ExploreLinks() {
  return (
    <section aria-labelledby="explore-heading" className="border-t border-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-accent">
            <span className="h-px w-6 bg-accent/50" />
            Guides and tools
          </span>
          <h2
            id="explore-heading"
            className="mt-4 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.01em] text-foreground sm:text-4xl"
          >
            Plan a night, a trip or a school club
          </h2>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {EXPLORE_LINKS.map((l) => (
            <li key={l.href} className="border-t border-border">
              <Link href={l.href} className="group block py-6">
                <span className="inline-flex items-center gap-1.5 text-base font-semibold text-foreground transition-colors group-hover:text-accent">
                  {l.title}
                  <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-foreground/60">{l.detail}</span>
              </Link>
            </li>
          ))}
          <li className="border-t border-border">
            <Link href="/guides" className="group block py-6">
              <span className="inline-flex items-center gap-1.5 text-base font-semibold text-foreground transition-colors group-hover:text-accent">
                All {guides.length} guides
                <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
              <span className="mt-1.5 block text-sm leading-relaxed text-foreground/60">
                Every guide we have written, grouped by topic.
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}
