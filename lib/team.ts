/**
 * ============================================================================
 *  THE PEOPLE BEHIND ASTRIS SPACE
 * ============================================================================
 *  One source for the founders' names, roles, photos and bios. The About page,
 *  the two profile pages, the guide bylines, the club page and the structured
 *  data all read from here, so a name or a role is spelled one way everywhere.
 *
 *  Every fact below comes from the founders' own LinkedIn profiles, checked
 *  on 14 Dec 2026 and approved by the founders before publishing. Do not add a
 *  claim here that the founder has not confirmed.
 * ========================================================================== */

import type { ClusterId } from '@/lib/seo/types'
import { SITE_URL } from '@/lib/site-config'

export type TeamSlug = 'rohit-agrawal' | 'harshwardhan-patil'

export interface TeamMember {
  slug: TeamSlug
  name: string
  /** Job title as it appears on the site and in Person.jobTitle. */
  role: string
  /** Square headshot in /public/team. */
  photo: string
  linkedin: string
  /** One or two sentences for cards and bylines. */
  short: string
  /** The profile page body, one string per paragraph. */
  bio: string[]
  /** Short, checkable facts shown as a list on the profile page. */
  facts: string[]
  /** What the guides this person signs are about (Person.knowsAbout). */
  knowsAbout: string[]
  alumniOf: { name: string; url?: string }[]
}

export const TEAM: Record<TeamSlug, TeamMember> = {
  'rohit-agrawal': {
    slug: 'rohit-agrawal',
    name: 'Rohit Agrawal',
    role: 'Founder and Director',
    photo: '/team/rohit-agrawal.jpg',
    linkedin: 'https://www.linkedin.com/in/rohit-agrawal-397429192/',
    short:
      'Rohit founded Astris Space and leads its astronomy teaching. He has run workshops in more than 100 schools and spent over 500 hours at the telescope.',
    bio: [
      'Rohit Agrawal founded Astris Space and leads its astronomy teaching, from school clubs to dark-sky nights and astrophotography workshops. He has run astronomy workshops in more than 100 schools and has spent over 500 hours observing at the telescope.',
      'He has been a guest educator at more than 30 schools and colleges, including IIT Mandi. He wrote the children’s astronomy book Orbit: Revolving Around (Notion Press) and created ASTROPHYSICAST, a podcast listed in Chartable’s top 50 science podcasts.',
      'Through Research101 he mentored 24 students whose 34 papers were selected for the International Astronautical Congress in 2022, and he was nominated for the Royal Astronomical Society’s Annie Maunder award for outreach. He studied physics at the University of Delhi.',
    ],
    facts: [
      'Astronomy workshops in 100+ schools',
      '500+ hours of telescope observing',
      'Guest educator at 30+ schools and colleges, including IIT Mandi',
      'Author of Orbit: Revolving Around (Notion Press)',
      'Creator of the ASTROPHYSICAST podcast',
      'Nominated for the RAS Annie Maunder award for outreach',
    ],
    knowsAbout: ['Astronomy', 'Astrophysics', 'Astrophotography', 'Stargazing', 'Science education'],
    alumniOf: [{ name: 'University of Delhi', url: 'https://www.du.ac.in/' }],
  },
  'harshwardhan-patil': {
    slug: 'harshwardhan-patil',
    name: 'Harshwardhan Patil',
    role: 'Co-founder and CEO',
    photo: '/team/harshwardhan-patil.jpg',
    linkedin: 'https://www.linkedin.com/in/harsh-b-patil/',
    short:
      'Harshwardhan co-founded Astris Space and runs it as CEO. He leads the work with schools and resorts: clubs, space camps and Space Lab set-ups.',
    bio: [
      'Harshwardhan Patil co-founded Astris Space and runs the company as CEO. He leads its work with schools and resorts: astronomy clubs, space camps and Space Lab set-ups, and the programmes that bring the night sky to resort guests.',
      'He holds a BTech in Mechanical Engineering from Walchand College of Engineering, Sangli, and is completing an MBA at the Department of Management Studies, IIT Roorkee. As an engineering student he captained his college team to All India Rank 2 at SAE India’s Efficycle competition.',
      'He is also a director of Janseva, an NGO in Sangli that runs two government-aided schools.',
    ],
    facts: [
      'Leads Astris programmes for schools and resorts',
      'BTech, Mechanical Engineering, Walchand College of Engineering, Sangli',
      'MBA (in progress), DoMS, IIT Roorkee',
      'Captain, All India Rank 2 at SAE India Efficycle',
      'Director, Janseva, which runs two government-aided schools',
    ],
    knowsAbout: ['Astronomy education', 'School STEM programmes', 'Space labs for schools', 'Resort astronomy programmes'],
    alumniOf: [{ name: 'Walchand College of Engineering, Sangli', url: 'https://www.walchandsangli.ac.in/' }],
  },
}

export const FOUNDERS: TeamMember[] = [TEAM['rohit-agrawal'], TEAM['harshwardhan-patil']]

export const teamPath = (slug: TeamSlug) => `/team/${slug}`
export const personId = (slug: TeamSlug) => `${SITE_URL}/team/${slug}#person`

/**
 * Who signs each guide cluster. Rohit writes the sky guides; Harshwardhan
 * signs the guides about running programmes in schools and resorts.
 */
const CLUSTER_AUTHOR: Record<ClusterId, TeamSlug> = {
  stargazing: 'rohit-agrawal',
  astrophotography: 'rohit-agrawal',
  'astro-tourism': 'rohit-agrawal',
  'astronomy-stays': 'rohit-agrawal',
  'astronomy-club': 'harshwardhan-patil',
  'astronomy-education': 'harshwardhan-patil',
  'resort-astronomy': 'harshwardhan-patil',
}

export function authorFor(cluster: ClusterId): TeamMember {
  return TEAM[CLUSTER_AUTHOR[cluster]]
}

/** A compact Person node for use inside other graphs (Article.author, founder). */
export function personRef(m: TeamMember) {
  return {
    '@type': 'Person',
    '@id': personId(m.slug),
    name: m.name,
    jobTitle: m.role,
    url: `${SITE_URL}${teamPath(m.slug)}`,
    sameAs: [m.linkedin],
  }
}

/**
 * ISRO registration. Worded exactly as ISRO's letter of 15 June 2026 puts it,
 * and linked to the letter itself so anyone can check it.
 */
export const ISRO_SPACE_TUTOR = {
  title: 'Registered Space Tutor of ISRO',
  period: '15 June 2026 to 15 June 2029',
  issuer: 'ISRO Capacity Building and Public Outreach',
  letter: '/documents/isro-registered-space-tutor-letter.pdf',
  summary:
    'ISRO selected Astris SpaceEd LLP as a Registered Space Tutor for three years, from 15 June 2026 to 15 June 2029, to promote space education among students.',
} as const
