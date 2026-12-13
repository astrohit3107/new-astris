import type { Metadata } from 'next'

import { whatsappHref } from '@/lib/site-config'
import LeadPage from '@/components/nakshatraalay/lead-page'

/**
 * /groups — astronomy evenings for teams and private groups.
 *
 * Until 14 Dec 2026 this sold group nights at Nakshatraalay, which is
 * relocating. Groups now come to a Saturday at Sambhar Lake, or we bring the
 * telescopes and astronomers to their venue, as we already do for hotels,
 * universities and travel networks.
 */
const PATH = '/groups'
const TITLE = 'Group & Corporate Astronomy Experiences near Delhi'
const DESCRIPTION =
  'Astronomy evenings for company teams, photography groups and private groups: a Saturday at Sambhar Lake, or our telescopes and astronomers at your venue.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  keywords: ['corporate offsite near Delhi', 'group stargazing Delhi NCR', 'team astronomy experience'],
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, siteName: 'Astris Space' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const groupHref = whatsappHref(
  "Hello Astris Space, I'd like to plan a group astronomy evening.\n\nOrganisation:\nGroup size:\nPreferred date:\nAt Sambhar Lake or at our venue:",
)

export default function GroupsPage() {
  return (
    <LeadPage
      eyebrow="Astris Space · For groups"
      heading="Bring your team under the stars"
      intro="A night at the telescope works as an offsite, a club outing or a celebration. Bring your group to a Saturday at Sambhar Lake, or we bring the telescopes and astronomers to you."
      points={[
        {
          title: 'Sambhar Lake, any Saturday',
          detail: 'Dinner, four to five hours at the telescope under a dark rural sky, a night’s stay and breakfast. Book seats for the whole group.',
          href: '/astroventure-nights/sambhar-lake',
        },
        { title: 'At your venue', detail: 'Telescopes, astronomers and a guided session at your hotel, campus or offsite location.' },
        { title: 'Photography groups', detail: 'A night built for cameras, with guidance for people who already shoot and want to shoot the sky.' },
        { title: 'Built around your date', detail: 'Tell us when you want to go and we will tell you honestly what the Moon is doing that night.' },
      ]}
      ctaLabel="Plan a group evening"
      ctaHref={groupHref}
      backHref="/"
      backLabel="Astris Space"
    />
  )
}
