/**
 * ============================================================================
 *  HINDI GUIDES — /hi/<english slug>
 * ============================================================================
 *  Hindi versions of the ten guides that bring the most Hindi and Hinglish
 *  searches. Each is a full translation of its English page, written for a
 *  Hindi reader rather than word for word, and shares the English page's
 *  author, cluster and structure. Calculated tables are taken from the English
 *  guide at build time so the numbers can never drift apart.
 *
 *  Each page and its English twin point at each other with hreflang
 *  (app/hi/[...guide] and app/[...guide]).
 * ========================================================================== */
import type { Guide } from '@/lib/seo/types'
import { getGuide } from '@/lib/seo/registry'
import { hiStargazing } from '@/lib/seo/content/hi/stargazing'
import { hiClub } from '@/lib/seo/content/hi/club'
import { hiMore } from '@/lib/seo/content/hi/more'

export const HINDI_RELEASED = '2026-12-14'

/** A Hindi guide as written: the English slug it translates, plus the text. */
export type HindiGuideInput = Omit<Guide, 'slug' | 'cluster' | 'isHub' | 'related' | 'updated'> & { en: string }

const INPUTS: HindiGuideInput[] = [...hiStargazing, ...hiClub, ...hiMore]
const HAS_HINDI = new Set(INPUTS.map((h) => h.en))

export const hindiGuides: Guide[] = INPUTS.map(({ en, ...h }) => {
  const english = getGuide(en)
  if (!english) throw new Error(`Hindi guide for a missing English guide: ${en}`)
  return {
    ...h,
    slug: `hi/${en}`,
    cluster: english.cluster,
    isHub: english.isHub,
    // Only Hindi pages link onward from a Hindi page; English links stay in the footer.
    related: (english.related ?? []).filter((r) => HAS_HINDI.has(r)).map((r) => `hi/${r}`),
    updated: HINDI_RELEASED,
  }
})

const bySlug = new Map(hindiGuides.map((g) => [g.slug, g]))

export const getHindiGuide = (slug: string) => bySlug.get(slug)

/** The Hindi page for an English guide, if there is one. */
export const hindiPathFor = (englishSlug: string) => (HAS_HINDI.has(englishSlug) ? `/hi/${englishSlug}` : undefined)

export const englishSlugOf = (hindiSlug: string) => hindiSlug.replace(/^hi\//, '')
