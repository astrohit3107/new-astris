'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { contactEventFor, trackConversion } from '@/lib/analytics'

/**
 * The Google tag (Google Analytics) plus site-wide contact-link tracking.
 *
 * The root layout passes `tagId` on production only, so previews and local
 * builds send nothing to Google. The click listener runs everywhere and also
 * records WhatsApp, phone and email taps in Vercel Analytics, so every CTA on
 * the site is measured without wiring each button by hand.
 *
 * A GTM- id loads the snippet exactly as Google gave it (gtm.js, the
 * measurement settings live in the container); a G- id loads gtag.js.
 */
export default function GoogleAnalytics({ tagId }: { tagId?: string }) {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link) return
      const name = contactEventFor(link.getAttribute('href') ?? '')
      if (name) trackConversion(name, { page: window.location.pathname })
    }
    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  if (!tagId) return null

  const isContainer = tagId.startsWith('GTM-')
  const src = isContainer
    ? `https://www.googletagmanager.com/gtm.js?id=${tagId}`
    : `https://www.googletagmanager.com/gtag/js?id=${tagId}`

  return (
    <>
      <Script src={src} strategy="afterInteractive" />
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());${isContainer ? '' : `\ngtag('config', '${tagId}');`}`}
      </Script>
    </>
  )
}
