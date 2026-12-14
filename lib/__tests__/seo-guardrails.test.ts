import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import nextConfig from '@/next.config.mjs'
import { experienceEntries, guideEntries, istDate, pageEntries, sitemapIndexXml, SITEMAP_SEGMENTS } from '@/lib/seo/sitemap'
import { guides, getGuide } from '@/lib/seo/registry'
import { NAKSHATRAALAY } from '@/lib/nakshatraalay-data'
import { destinations, events, eventsForDestination, getDestination, testimonials, WEEKENDS_AHEAD } from '@/lib/astroventure-data'
import { slotEventJsonLd } from '@/lib/seo/event-schema'
import { contactEventFor } from '@/lib/analytics'
import { EXPLORE_LINKS } from '@/components/explore-links'

/**
 * SEO guardrails, added 14 Dec 2026 after an audit found Google indexing
 * about 18% of the sitemap. Each test pins one thing that went wrong once.
 */

const all = [...pageEntries(), ...experienceEntries(), ...guideEntries()]
const today = istDate()

describe('sitemap', () => {
  it('lists every URL once', () => {
    const paths = all.map((e) => e.path)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('gives every URL a real date, never a future one', () => {
    for (const e of all) {
      expect(e.lastModified, e.path).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(e.lastModified <= today, `${e.path} is dated ${e.lastModified}`).toBe(true)
    }
  })

  it('never lists a URL that redirects', async () => {
    const sources = new Set((await nextConfig.redirects!()).map((r) => r.source))
    for (const e of all) expect(sources.has(e.path), e.path).toBe(false)
  })

  it('leaves out API routes and noindex pages', () => {
    const paths = all.map((e) => e.path)
    for (const p of ['/first-light', '/sky-calendar']) expect(paths).not.toContain(p)
    expect(paths.some((p) => p.startsWith('/api'))).toBe(false)
  })

  it('only submits Nakshatraalay experiences while they can be booked', () => {
    const listed = experienceEntries().some((e) => e.path.startsWith('/experiences/'))
    expect(listed).toBe(NAKSHATRAALAY.bookingsOpen)
  })

  it('dates each segment in the index by its newest page, not the build', () => {
    const xml = sitemapIndexXml([...SITEMAP_SEGMENTS])
    const newestGuide = guideEntries().map((e) => e.lastModified).sort().at(-1)!
    expect(xml).toContain(`<lastmod>${newestGuide}</lastmod>`)
    expect(xml).not.toMatch(/<lastmod>\d{4}-\d{2}-\d{2}T/)
  })
})

describe('guide metadata', () => {
  it('keeps titles within 60 characters and unique', () => {
    for (const g of guides) expect(g.title.length, `${g.slug}: ${g.title}`).toBeLessThanOrEqual(60)
    expect(new Set(guides.map((g) => g.title)).size).toBe(guides.length)
  })

  it('keeps descriptions within 160 characters and unique', () => {
    for (const g of guides) expect(g.description.length, g.slug).toBeLessThanOrEqual(160)
    expect(new Set(guides.map((g) => g.description)).size).toBe(guides.length)
  })
})

describe('facts that must match the business', () => {
  it('never says Nakshatraalay is running while it is closed', () => {
    if (NAKSHATRAALAY.status === 'open') return
    const text = JSON.stringify(guides)
    expect(text).not.toMatch(/runs Nakshatraalay/i)
    expect(text).not.toMatch(/Nakshatraalay[^.]{0,80}\bin Gurgaon\b/)
  })

  it('shows no price, dates or seat counts for quote-only trips', () => {
    const quoteOnly = destinations.filter((d) => d.quoteOnly)
    expect(quoteOnly.map((d) => d.slug).sort()).toEqual(['kasol', 'solang-valley'])
    for (const d of quoteOnly) {
      expect(d.pricing, d.slug).toBeUndefined()
      expect(events.some((e) => e.destinationSlug === d.slug), d.slug).toBe(false)
      expect(d.quoteOnly!.minGroup).toBe(5)
    }
  })

  it('only publishes reviews the guest agreed to', () => {
    for (const t of testimonials) expect(t.permission).toBe(true)
  })
})

describe('homepage links', () => {
  it('points every guides-and-tools link at a page that exists', () => {
    const otherRoutes = new Set([...pageEntries(), ...guideEntries()].map((e) => e.path))
    for (const l of EXPLORE_LINKS) {
      const ok = Boolean(getGuide(l.href.slice(1))) || otherRoutes.has(l.href)
      expect(ok, l.href).toBe(true)
    }
  })
})

describe('contact tracking', () => {
  it('recognises WhatsApp, phone and email links', () => {
    expect(contactEventFor('https://wa.me/917581821834?text=hi')).toBe('whatsapp_click')
    expect(contactEventFor('tel:+917581821834')).toBe('phone_click')
    expect(contactEventFor('mailto:contact@astriseducation.in')).toBe('email_click')
    expect(contactEventFor('/astronomy-club')).toBeNull()
  })
})

describe('images', () => {
  // Raised by scripts/optimize-images.mjs on 14 Dec 2026 (32.7 MB -> 16.1 MB).
  // A new photo straight off a camera fails here: run that script on it.
  const BUDGET_KB = 900
  function* walk(dir: string): Generator<string> {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name)
      if (e.isDirectory()) yield* walk(p)
      else if (/\.(jpe?g|png|webp)$/i.test(e.name)) yield p
    }
  }

  it(`keeps every image in public/ under ${BUDGET_KB} KB`, () => {
    const heavy = [...walk('public')]
      .map((f) => ({ f, kb: Math.round(statSync(f).size / 1024) }))
      .filter((x) => x.kb > BUDGET_KB)
      .map((x) => `${x.f} (${x.kb} KB)`)
    expect(heavy).toEqual([])
  })
})

describe('Sambhar Saturdays', () => {
  const sambhar = getDestination('sambhar-lake')!
  const slots = eventsForDestination('sambhar-lake')

  it('always lists the next twelve Saturdays, like the booking form', () => {
    expect(slots).toHaveLength(WEEKENDS_AHEAD)
    for (const e of slots) expect(new Date(`${e.date}T12:00:00Z`).getUTCDay(), e.date).toBe(6)
    expect(slots[0].date >= istDate()).toBe(true)
  })

  it('marks each Saturday up as a complete Event with real prices', () => {
    const ld = slotEventJsonLd(slots[0], sambhar, 'https://www.astriseducation.in/astroventure-nights/sambhar-lake')
    expect(ld.startDate).toBe(slots[0].date)
    expect(ld.endDate > ld.startDate).toBe(true)
    expect(ld.location.address.addressRegion).toBe('Rajasthan')
    expect(ld.image[0]).toMatch(/^https:\/\//)
    // Per person: tent shared (Rs 4,000) to a room alone (Rs 8,400), as charged.
    expect(ld.offers).toMatchObject({ '@type': 'AggregateOffer', lowPrice: 4000, highPrice: 8400, priceCurrency: 'INR' })
  })
})

/* ------------------------------------------------------------ people + ISRO */
import { guideJsonLd } from '@/lib/seo/schema'
import { FOUNDERS, ISRO_SPACE_TUTOR, authorFor } from '@/lib/team'

describe('authors', () => {
  it('every guide is signed by a founder with a profile page and photo', () => {
    for (const g of guides) {
      const a = authorFor(g.cluster)
      expect(FOUNDERS).toContain(a)
      const article = (guideJsonLd(g)['@graph'] as Record<string, any>[])[0]
      expect(article.author['@type']).toBe('Person')
      expect(article.author.name).toBe(a.name)
    }
    for (const f of FOUNDERS) expect(statSync(path.join('public', f.photo)).size).toBeGreaterThan(5_000)
  })
})

describe('ISRO wording', () => {
  // ISRO's letter says "Registered Space Tutor of ISRO". Nothing stronger.
  const files: string[] = []
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = path.join(d, n)
      if (n === 'node_modules' || n === '__tests__' || n.startsWith('.')) continue
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.(tsx?|mdx?)$/.test(n)) files.push(p)
    }
  }
  ;['app', 'components', 'lib'].forEach(walk)

  it('never calls Astris an official or affiliated ISRO tutor', () => {
    for (const f of files) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/official ISRO|affiliated ISRO|ISRO[- ]affiliated|ISRO[- ]certified|ISRO[- ]approved/i)
    }
  })

  it('links the letter that backs the claim', () => {
    expect(statSync(path.join('public', ISRO_SPACE_TUTOR.letter)).size).toBeGreaterThan(10_000)
  })
})

/* -------------------------------------------------------------- sky events */
import { Body, Equator, Horizon, Observer } from 'astronomy-engine'
import { skyEventPages, visibilityByCity, CATALOGUE_FROM, CATALOGUE_TO } from '@/lib/astronomy/sky-events'

describe('sky event pages', () => {
  const pages = skyEventPages()

  it('has one page per event, with short unique slugs and titles', () => {
    expect(pages.length).toBeGreaterThan(10)
    expect(new Set(pages.map((p) => p.slug)).size).toBe(pages.length)
    for (const p of pages) {
      expect(p.slug).toMatch(/^[a-z0-9-]+$/)
      expect(p.title.length, p.title).toBeLessThanOrEqual(60)
      expect(p.date >= CATALOGUE_FROM && p.date <= CATALOGUE_TO).toBe(true)
    }
  })

  it('pins events we know: Geminids 2026 and the solar eclipse of 2 Aug 2027', () => {
    expect(pages.find((p) => p.slug === 'geminids-meteor-shower-2026')?.date).toBe('2026-12-14')
    const solar = pages.find((p) => p.slug === 'solar-eclipse-august-2027')!
    expect(solar.date).toBe('2027-08-02')
    // Total over North Africa, only partial from India: never claim more.
    expect(visibilityByCity(solar).every((r) => r.state !== 'visible')).toBe(true)
  })

  it('never publishes an event nobody in India can see', () => {
    for (const p of pages) {
      expect(visibilityByCity(p).some((r) => r.state !== 'not-visible'), p.slug).toBe(true)
    }
  })

  it('never sends anyone to look for a planet pairing in daylight', () => {
    for (const p of pages.filter((x) => x.type === 'CONJUNCTION')) {
      for (const r of visibilityByCity(p)) {
        if (r.state === 'not-visible' || !r.event) continue
        const at = r.when ?? r.event.peak
        const ob = new Observer(r.location.latitude, r.location.longitude, r.location.elevation)
        const eq = Equator(Body.Sun, at, ob, true, true)
        expect(Horizon(at, ob, eq.ra, eq.dec, 'normal').altitude, `${p.slug} ${r.location.slug}`).toBeLessThan(-5) // end of civil twilight, allowing for refraction
      }
    }
  })

  it('sitemap lists the index and only events near the build date', () => {
    const paths = guideEntries().map((e) => e.path)
    expect(paths).toContain('/sky-events')
    const events = paths.filter((p) => p.startsWith('/sky-events/'))
    expect(events.length).toBeGreaterThan(0)
    expect(events.length).toBeLessThan(pages.length)
  })
}, 120_000)

/* ------------------------------------------------- phase 3: venue, widget, cities */
import { NAKSHATRAALAY_OPENING } from '@/lib/nakshatraalay-data'
import { tonightDate, tonightFor } from '@/lib/astronomy/tonight'
import { embedSnippet } from '@/lib/widget-snippet'
import { getLocation as locationBySlug } from '@/lib/astronomy/observer'
import { getGuide as guideBySlug } from '@/lib/seo/registry'

describe('Nakshatraalay opening', () => {
  it('says February 2027 in Delhi NCR, and nothing about a move or a reopening', () => {
    expect(NAKSHATRAALAY_OPENING.month).toBe('February 2027')
    expect(NAKSHATRAALAY_OPENING.area).toBe('Delhi NCR')
    const files = ['app', 'components', 'lib'].flatMap((d) =>
      readdirSync(d, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && /\.(ts|tsx)$/.test(f.name) && !f.parentPath.includes('__tests__'))
        .map((f) => path.join(f.parentPath, f.name)),
    )
    const stale = files.filter((f) => /moving to a new location|reopens? (at|as soon|when)|on the move/i.test(readFileSync(f, 'utf8')))
    expect(stale).toEqual([])
  })
})

describe("tonight's sky widget", () => {
  const delhi = locationBySlug('delhi')!

  it('treats 2 am as still last night, and noon as tonight', () => {
    expect(tonightDate(delhi, new Date('2027-01-10T20:30:00Z'))).toBe('2027-01-10') // 2 am IST on the 11th
    expect(tonightDate(delhi, new Date('2027-01-11T06:30:00Z'))).toBe('2027-01-11') // noon IST
  })

  it('gives a dark window and only naked-eye planets', () => {
    const t = tonightFor(delhi, new Date('2027-02-11T06:30:00Z'))
    expect(t.darkFrom!.getTime()).toBeLessThan(t.darkTo!.getTime())
    expect(t.planets.map((p) => p.name)).toContain('Jupiter') // opposition night
    expect(t.planets.some((p) => p.name === 'Uranus' || p.name === 'Neptune')).toBe(false)
  })

  it('puts the credit link outside the iframe, pointing at the calendar', () => {
    const code = embedSnippet('https://www.astriseducation.in', delhi)
    const [frame, credit] = code.split('\n')
    expect(frame).toMatch(/^<iframe src="https:\/\/www\.astriseducation\.in\/embed\/tonight\/delhi"/)
    expect(credit).toContain('href="https://www.astriseducation.in/stargazing-calendar/delhi"')
  })

  it('keeps /embed out of the sitemap', () => {
    const all = [...pageEntries(), ...guideEntries()].map((e) => e.path)
    expect(all.some((p) => p.startsWith('/embed'))).toBe(false)
    expect(all).toContain('/tools/tonight-sky-widget')
  })
})

describe('school club city pages', () => {
  it('each carry a 12-month darkness table calculated for that city', () => {
    for (const slug of ['delhi', 'noida', 'bangalore', 'chennai', 'chandigarh']) {
      const g = guideBySlug(`astronomy-club-for-schools/${slug}`)!
      const t = g.sections.find((s) => s.kind === 'table' && s.heading.startsWith('When it gets dark'))
      expect(t && t.kind === 'table' && t.rows.length, slug).toBe(12)
    }
    const delhi = guideBySlug('astronomy-club-for-schools/delhi')!.sections.find((s) => s.kind === 'table' && s.heading.startsWith('When it gets dark'))
    const chennai = guideBySlug('astronomy-club-for-schools/chennai')!.sections.find((s) => s.kind === 'table' && s.heading.startsWith('When it gets dark'))
    // Different cities, different numbers: these are not one template with the name swapped.
    expect(JSON.stringify(delhi)).not.toEqual(JSON.stringify(chennai).replaceAll('Chennai', 'Delhi'))
  })
})

describe('Hindi pages', async () => {
  const { hindiGuides, hindiPathFor } = await import('@/lib/seo/hindi')
  const { generateMetadata: englishMeta } = await import('@/app/[...guide]/page')
  const { generateMetadata: hindiMeta } = await import('@/app/hi/[...guide]/page')

  it('has the ten top pages, each with a live English twin', () => {
    expect(hindiGuides).toHaveLength(10)
    for (const g of hindiGuides) expect(getGuide(g.slug.replace(/^hi\//, '')), g.slug).toBeDefined()
  })

  it('keeps Hindi titles within 60 characters and descriptions within 160', () => {
    for (const g of hindiGuides) {
      expect([...g.title].length, g.slug).toBeLessThanOrEqual(60)
      expect([...g.description].length, g.slug).toBeLessThanOrEqual(160)
    }
  })

  it('links each pair both ways with hreflang', async () => {
    for (const g of hindiGuides) {
      const en = g.slug.replace(/^hi\//, '')
      const hi = await hindiMeta({ params: Promise.resolve({ guide: g.slug.split('/').slice(1) }) })
      const eng = await englishMeta({ params: Promise.resolve({ guide: en.split('/') }) })
      expect(hi.alternates?.canonical, g.slug).toBe(`/${g.slug}`)
      expect(hi.alternates?.languages?.['en-IN' as never], g.slug).toBe(`/${en}`)
      expect(eng.alternates?.languages?.['hi-IN' as never], en).toBe(`/${g.slug}`)
      expect(hindiPathFor(en)).toBe(`/${g.slug}`)
    }
  })

  it('only links onward to pages that exist in Hindi', () => {
    const slugs = new Set(hindiGuides.map((g) => g.slug))
    for (const g of hindiGuides) for (const r of g.related ?? []) expect(slugs.has(r), `${g.slug} -> ${r}`).toBe(true)
  })

  it('is in the sitemap', () => {
    const paths = new Set(guideEntries().map((e) => e.path))
    for (const g of hindiGuides) expect(paths.has(`/${g.slug}`), g.slug).toBe(true)
  })

  it('carries the calculated Delhi darkness table with all twelve months', () => {
    const delhi = hindiGuides.find((g) => g.slug === 'hi/astronomy-club-for-schools/delhi')!
    const t = delhi.sections.find((s) => s.kind === 'table' && s.heading.startsWith('दिल्ली में अंधेरा'))
    expect(t && t.kind === 'table' ? t.rows.length : 0).toBe(12)
  })
})

describe('club city pages', () => {
  const cities = guides.filter((g) => /^astronomy-club-for-schools\/[a-z-]+$/.test(g.slug) && !/how-to-start|activities/.test(g.slug))
  const eventsOf = (slug: string) => {
    const s = getGuide(slug)!.sections.find((x) => x.kind === 'table' && x.heading.startsWith('Sky events'))
    return s && s.kind === 'table' ? s : undefined
  }

  it('gives every city its own sky-events table', () => {
    for (const g of cities) expect(eventsOf(g.slug), g.slug).toBeDefined()
    expect(eventsOf('astronomy-club-for-schools/chennai')!.rows).not.toEqual(eventsOf('astronomy-club-for-schools/kolkata')!.rows)
  })

  it('never lists anything under 10 degrees up', () => {
    for (const g of cities)
      for (const r of eventsOf(g.slug)!.rows) {
        const deg = r[2].match(/(\d+)°/)
        if (deg) expect(Number(deg[1]), `${g.slug}: ${r[2]}`).toBeGreaterThanOrEqual(10)
      }
  })

  it('no longer repeats the four model points on every city page', () => {
    for (const g of cities) expect(g.sections.some((s) => s.kind === 'points' && s.heading === 'How it works'), g.slug).toBe(false)
  })
})
