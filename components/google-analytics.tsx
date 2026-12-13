'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { GA_ID, contactEventFor, trackConversion } from '@/lib/analytics'

/**
 * Google Analytics 4 plus site-wide contact-link tracking.
 *
 * GA4 loads only when NEXT_PUBLIC_GA_ID is set, so previews and local builds
 * send nothing to Google. The click listener runs either way and records
 * WhatsApp, phone and email taps in Vercel Analytics too, so every CTA on the
 * site is measured without wiring each button by hand.
 */
export default function GoogleAnalytics() {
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

  if (!GA_ID) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  )
}
