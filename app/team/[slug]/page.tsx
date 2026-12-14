import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'

import Header from '@/components/header'
import Footer from '@/components/footer'
import { Eyebrow, Rule } from '@/components/program/ui'
import { guides } from '@/lib/seo/registry'
import { SITE_URL, absoluteUrl } from '@/lib/site-config'
import { TEAM, authorFor, personId, teamPath, type TeamSlug } from '@/lib/team'

/**
 * /team/[slug] — one profile page per founder.
 *
 * These pages exist so every guide byline links to a real person with a
 * checkable record, and so search engines can tie the guides, the person and
 * Astris Space together as one set of entities.
 */

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(TEAM).map((slug) => ({ slug }))
}

type Params = { slug: string }

const memberFor = (slug: string) => TEAM[slug as TeamSlug]

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const m = memberFor(slug)
  if (!m) return {}
  const title = `${m.name}, ${m.role} | Astris Space`
  return {
    title: { absolute: title },
    description: m.short,
    alternates: { canonical: teamPath(m.slug) },
    openGraph: {
      type: 'profile',
      title,
      description: m.short,
      url: teamPath(m.slug),
      siteName: 'Astris Space',
      images: [{ url: m.photo, width: 640, height: 640, alt: m.name }],
    },
    twitter: { card: 'summary', title, description: m.short, images: [m.photo] },
  }
}

export default async function TeamMemberPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const m = memberFor(slug)
  if (!m) notFound()

  const url = absoluteUrl(teamPath(m.slug))
  const written = guides.filter((g) => authorFor(g.cluster).slug === m.slug)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: `${m.name}, ${m.role}`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': personId(m.slug) },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'Person',
        '@id': personId(m.slug),
        name: m.name,
        jobTitle: m.role,
        url,
        image: absoluteUrl(m.photo),
        description: m.short,
        worksFor: { '@id': `${SITE_URL}/#organization` },
        knowsAbout: m.knowsAbout,
        alumniOf: m.alumniOf.map((a) => ({ '@type': 'CollegeOrUniversity', name: a.name, url: a.url })),
        sameAs: [m.linkedin],
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Astris Space', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'About', item: absoluteUrl('/about') },
          { '@type': 'ListItem', position: 3, name: m.name, item: url },
        ],
      },
    ],
  }

  return (
    <div className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-foreground/50">
              <li>
                <Link href="/" className="transition-colors hover:text-foreground">Astris Space</Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ChevronRight size={12} aria-hidden="true" className="text-foreground/30" />
                <Link href="/about" className="transition-colors hover:text-foreground">About</Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ChevronRight size={12} aria-hidden="true" className="text-foreground/30" />
                <span aria-current="page" className="text-foreground/70">{m.name}</span>
              </li>
            </ol>
          </nav>

          <header className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center">
            <img
              src={m.photo}
              alt={`${m.name}, ${m.role} of Astris Space`}
              width={640}
              height={640}
              className="h-40 w-40 shrink-0 rounded-3xl object-cover sm:h-48 sm:w-48"
            />
            <div>
              <Eyebrow>Astris Space</Eyebrow>
              <h1 className="font-display mt-4 text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-foreground sm:text-5xl">
                {m.name}
              </h1>
              <p className="mt-3 text-lg text-foreground/70">{m.role}</p>
              <a
                href={m.linkedin}
                target="_blank"
                rel="noopener noreferrer me"
                className="mt-4 inline-flex text-sm font-semibold text-accent underline-offset-4 hover:underline"
              >
                LinkedIn profile ↗
              </a>
            </div>
          </header>

          <div className="mt-12 space-y-5 text-pretty text-[17px] leading-[1.75] text-foreground/80">
            {m.bio.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>

          <section aria-labelledby="facts-h" className="mt-14">
            <h2 id="facts-h" className="text-xl font-semibold text-foreground">At a glance</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {m.facts.map((f) => (
                <li key={f} className="rounded-2xl border border-border bg-foreground/[0.02] px-5 py-4 text-sm leading-relaxed text-foreground/80">
                  {f}
                </li>
              ))}
            </ul>
          </section>

          {written.length > 0 && (
            <section aria-labelledby="guides-h" className="mt-16">
              <h2 id="guides-h" className="text-xl font-semibold text-foreground">Guides by {m.name.split(' ')[0]}</h2>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {written.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/${g.slug}`} className="block py-4 text-foreground/80 transition-colors hover:text-foreground">
                      {g.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Rule className="mt-16" />
          <p className="mt-6 text-sm text-foreground/60">
            <Link href="/about" className="underline-offset-4 hover:underline">About Astris Space</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
