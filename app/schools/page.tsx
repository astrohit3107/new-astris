import type { Metadata } from 'next'

import { whatsappHref } from '@/lib/site-config'
import { NAKSHATRAALAY } from '@/lib/nakshatraalay-data'
import LeadPage from '@/components/nakshatraalay/lead-page'

/**
 * /schools — the one entry point for schools.
 *
 * Until 14 Dec 2026 this page sold school trips to Nakshatraalay. The venue is
 * relocating, so the page now routes a school to what Astris runs today: the
 * weekly club, the Space Lab and a telescope session on the school's own
 * campus. The Nakshatraalay visit returns as a card when the venue reopens.
 */
const PATH = '/schools'
const TITLE = 'Astronomy Programmes for Schools in India | Astris Space'
const DESCRIPTION =
  'A weekly astronomy club at no cost to the school, a permanent Space Lab, or a telescope session on your campus. Programmes for Grades 4 to 12.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  keywords: ['astronomy for schools', 'astronomy club for schools', 'space lab for schools', 'telescope session for schools'],
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PATH, siteName: 'Astris Space' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const schoolHref = whatsappHref(
  "Hello Astris Space, I'd like to plan astronomy for our school.\n\nSchool:\nCity:\nGrades:\nApproximate number of students:\nWhat we're interested in (club, Space Lab, a session):",
)

const venueOpen = NAKSHATRAALAY.status === 'open'

export default function SchoolsPage() {
  return (
    <LeadPage
      eyebrow="Astris Space · For schools"
      heading="Astronomy for your school"
      intro="Schools work with us in three ways: a weekly club run on your campus, a permanent Space Lab with a year-long curriculum, or a single telescope session for a class. Start with whichever fits your timetable."
      points={[
        {
          title: 'Astronomy Club',
          detail: '32 weekly sessions a year for Grades 4 to 12, linked to NCERT chapters, at no cost to the school. Book a free 20-minute assembly demo.',
          href: '/astronomy-club',
        },
        {
          title: 'Space Lab (AstroEd)',
          detail: 'A permanent astronomy lab inside the school, with telescopes and a year-long curriculum for Grades 4 to 12.',
          href: '/astroed',
        },
        {
          title: 'A session on your campus',
          detail: 'Safe solar observing in school hours, or an evening sky-watch, shaped around one class group and its timings.',
        },
        {
          title: 'Starting a club: the guide',
          detail: 'How a school astronomy club works, what it needs, activities by grade, and city guides from Delhi to Chennai.',
          href: '/astronomy-club-for-schools',
        },
        ...(venueOpen
          ? [
              {
                title: `A night at ${NAKSHATRAALAY.name}`,
                detail: 'A school evening at our own telescope destination, with every student at the eyepiece.',
                href: '/nakshatraalay/gurgaon',
              },
            ]
          : []),
      ]}
      ctaLabel="Talk to us on WhatsApp"
      ctaHref={schoolHref}
      backHref="/"
      backLabel="Astris Space"
    />
  )
}
