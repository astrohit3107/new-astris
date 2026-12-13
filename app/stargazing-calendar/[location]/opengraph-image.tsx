import { LOCATIONS, getLocation } from '@/lib/astronomy/observer'
import { OG_SIZE, ogCard } from '@/lib/seo/og-card'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Stargazing calendar by Astris Space'

export function generateStaticParams() {
  return LOCATIONS.map((l) => ({ location: l.slug }))
}

export default async function CalendarOgImage({ params }: { params: Promise<{ location: string }> }) {
  const { location } = await params
  const l = getLocation(location)
  return ogCard({
    eyebrow: 'Stargazing calendar',
    title: l ? `The best nights to stargaze in ${l.name}` : 'The best nights to stargaze in India',
    subtitle: l ? `Moon, meteor showers and planets, calculated for ${l.name}, ${l.region}.` : undefined,
  })
}
