import { describe, expect, it } from 'vitest'

import nextConfig from '@/next.config.mjs'
import { experienceEntries, guideEntries, istDate, pageEntries, sitemapIndexXml, SITEMAP_SEGMENTS } from '@/lib/seo/sitemap'
import { guides, getGuide } from '@/lib/seo/registry'
import { NAKSHATRAALAY } from '@/lib/nakshatraalay-data'
import { destinations, events, testimonials } from '@/lib/astroventure-data'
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
    const otherRoutes = new Set(pageEntries().map((e) => e.path))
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
