import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import GuidePage from '@/components/seo/guide-page'
import { UI_HI } from '@/lib/seo/guide-ui'
import { englishSlugOf, getHindiGuide, hindiGuides } from '@/lib/seo/hindi'
import { guideJsonLd } from '@/lib/seo/schema'
import { SITE } from '@/lib/site-config'

/**
 * /hi/<slug>: Hindi guides. A static segment, so it is resolved before the
 * root [...guide] catch-all. Unknown paths 404.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return hindiGuides.map((g) => ({ guide: englishSlugOf(g.slug).split('/') }))
}

type Params = { guide: string[] }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { guide: segments } = await params
  const guide = getHindiGuide(`hi/${segments.join('/')}`)
  if (!guide) return {}
  const path = `/${guide.slug}`
  const english = `/${englishSlugOf(guide.slug)}`
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: path, languages: { 'hi-IN': path, 'en-IN': english, 'x-default': english } },
    keywords: guide.keywords ? [...guide.keywords] : undefined,
    openGraph: {
      type: 'article',
      title: guide.title,
      description: guide.description,
      url: path,
      siteName: SITE.name,
      locale: 'hi_IN',
      modifiedTime: guide.updated,
      images: [{ url: `/og/guides/${englishSlugOf(guide.slug)}`, width: 1200, height: 630, alt: guide.h1 }],
    },
    twitter: { card: 'summary_large_image', title: guide.title, description: guide.description },
    robots: { index: true, follow: true },
  }
}

export default async function HindiGuideRoute({ params }: { params: Promise<Params> }) {
  const { guide: segments } = await params
  const guide = getHindiGuide(`hi/${segments.join('/')}`)
  if (!guide) notFound()
  const english = `/${englishSlugOf(guide.slug)}`
  const trail = [
    { name: UI_HI.guides, href: '/guides' },
    { name: guide.h1, href: `/${guide.slug}` },
  ]
  const related = (guide.related ?? []).map((s) => getHindiGuide(s)).filter((g): g is NonNullable<typeof g> => g !== undefined)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(guide, { lang: 'hi-IN', trail })) }}
      />
      <GuidePage guide={guide} ui={UI_HI} trail={trail} related={related} languageLink={english} />
    </>
  )
}
