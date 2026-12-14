import React from "react"
import type { Metadata } from 'next'
import { Inter, Fraunces, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import GoogleAnalytics from '@/components/google-analytics'
import { GOOGLE_TAG_ID } from '@/lib/analytics'
import { ThemeProvider } from '@/components/theme-provider'
import { SITE, SITE_URL, absoluteUrl, LEGAL_ENTITY, REGISTERED_OFFICE } from '@/lib/site-config'
import { FOUNDERS, ISRO_SPACE_TUTOR, personRef } from '@/lib/team'
import './globals.css'

/**
 * Typography.
 *
 * These were previously constructed and then thrown away — assigned to unused
 * `_inter` / `_geistMono` bindings while `--font-sans` pointed at the bare
 * string 'Inter'. next/font self-hosts under a generated family name, so a
 * literal 'Inter' never matched and the whole site silently rendered in the
 * system UI font. Likewise `--font-display` referenced `--font-fraunces`,
 * which only existed inside the Astroventure Nights layout, so display
 * headings elsewhere fell back to Georgia.
 *
 * Each face now exposes a CSS variable, and the variables are applied to
 * <html> so every route gets them.
 */
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

/** Display serif for headlines — optical sizing gives it real presence large. */
const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces',
  axes: ['SOFT', 'WONK'],
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono-face',
})

const TITLE = "Astris Space | Astronomy Education, Stargazing & Telescopes"
const DESCRIPTION =
  'Experiential astronomy across India: AstroEd for schools, AstroTrain for resorts, stargazing nights and Nakshatra Scopes telescopes. Bring the universe closer.'

export const metadata: Metadata = {
  // Resolves relative OG/Twitter image paths and canonicals to absolute URLs
  // against the canonical production domain (never a *.vercel.app host).
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: SITE.name,
  // Tells Google the brand name for this site, alongside the WebSite schema.
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    locale: SITE.locale,
    images: [{ url: SITE.ogImage, width: 512, height: 512, alt: `${SITE.name} logo` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SITE.ogImage],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

/**
 * Site-identity structured data. The WebSite `name` is the primary signal
 * Google uses for the site name shown in search results — without it Google
 * falls back to guessing from the host (which is how "Vercel" appeared).
 */
function SiteIdentitySchema() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE.name,
        alternateName: [SITE.shortName],
        description: SITE.description,
        inLanguage: 'en-IN',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE.name,
        // The registered company. `name` stays the trading name people search
        // for; `legalName` is who actually contracts and holds the merchant
        // account, which is what payment providers verify against.
        legalName: LEGAL_ENTITY,
        alternateName: [SITE.shortName],
        url: `${SITE_URL}/`,
        description: SITE.description,
        email: 'contact@astriseducation.in',
        telephone: '+91 75818 21834',
        // Registered office of the LLP. Venues carry their own addresses.
        address: { '@type': 'PostalAddress', ...REGISTERED_OFFICE },
        // A raster logo with explicit dimensions. Google accepts SVG, but the
        // PNG is what it processes most reliably for the entity's icon.
        logo: {
          '@type': 'ImageObject',
          '@id': `${SITE_URL}/#logo`,
          url: absoluteUrl('/icon-512.png'),
          contentUrl: absoluteUrl('/icon-512.png'),
          width: 512,
          height: 512,
          caption: SITE.name,
        },
        image: { '@id': `${SITE_URL}/#logo` },
        // Profiles we actually control. `sameAs` is how Google ties this site
        // to the accounts already ranking beside it and resolves them to one
        // entity — without it they are unrelated results that happen to share
        // a name.
        sameAs: ['https://www.instagram.com/astris.space/'],
        founder: FOUNDERS.map(personRef),
        // Worded as ISRO's letter of 15 June 2026; the letter is on /about.
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          name: ISRO_SPACE_TUTOR.title,
          credentialCategory: 'Registration',
          recognizedBy: { '@type': 'GovernmentOrganization', name: 'Indian Space Research Organisation', alternateName: 'ISRO', url: 'https://www.isro.gov.in/' },
          validFrom: '2026-06-15',
          url: absoluteUrl(ISRO_SPACE_TUTOR.letter),
        },
      },
    ],
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning: next-themes writes the theme class onto <html>
    // before React hydrates — that inline write is what prevents a flash of the
    // wrong theme on first paint.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}
    >
      <head>
        <SiteIdentitySchema />
        {/* Scroll-reveal blocks ship hidden and are revealed by an observer.
            Without JS that would leave the page blank — so force them visible. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>
      </head>
      <body className={`font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Analytics />
        {/* Production only: previews and local builds send nothing to Google. */}
        <GoogleAnalytics tagId={process.env.VERCEL_ENV === 'production' ? GOOGLE_TAG_ID : undefined} />
      </body>
    </html>
  )
}
