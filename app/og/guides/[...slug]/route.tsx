import { getGuide, guides, clusterById } from '@/lib/seo/registry'
import { ogCardJpeg } from '@/lib/seo/og-card'

/**
 * Social preview card for each guide, at /og/guides/<guide slug>.
 * (Next cannot place an opengraph-image file under the root catch-all guide
 * route, so the card lives here and generateMetadata points to it.)
 * Every card is rendered at build time; unknown slugs are a 404.
 */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug.split('/') }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const guide = getGuide(slug.join('/'))
  if (!guide) return new Response('Not found', { status: 404 })
  return ogCardJpeg({
    eyebrow: clusterById.get(guide.cluster)?.name ?? 'Astris Space guide',
    title: guide.h1,
    cluster: guide.cluster,
  })
}
