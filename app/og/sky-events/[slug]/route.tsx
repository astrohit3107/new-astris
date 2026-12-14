import { getSkyEventPage, prettyDate, skyEventPages } from '@/lib/astronomy/sky-events'
import { LOCATIONS } from '@/lib/astronomy/observer'
import { ogCardJpeg } from '@/lib/seo/og-card'

/** Social preview card for each sky event page, at /og/sky-events/<slug>. */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return skyEventPages().map((p) => ({ slug: p.slug }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = getSkyEventPage(slug)
  if (!p) return new Response('Not found', { status: 404 })
  return ogCardJpeg({
    eyebrow: `Sky event · ${prettyDate(p.date)}`,
    title: p.h1,
    subtitle: `Visibility for ${LOCATIONS.length} places in India`,
    cluster: p.type === 'METEOR_SHOWER' ? 'stargazing' : p.type === 'ECLIPSE' ? 'astronomy-stays' : 'astrophotography',
  })
}
