import { after, NextResponse } from 'next/server'

import { describeClick, getPartner, isRealClick, recordPartnerClick } from '@/lib/partner-clicks'

export const runtime = 'nodejs'
/** Every click has to reach this code, so it is never cached. */
export const dynamic = 'force-dynamic'

/**
 * GET /go/jaagir?from=story-end
 *
 * Sends the visitor to the partner's booking page and records the click after
 * the response has gone, so a slow spreadsheet never delays anyone.
 *
 * Link to this with a plain <a>, not next/link: next/link prefetches.
 */
export async function GET(request: Request, { params }: { params: Promise<{ partner: string }> }) {
  const partner = getPartner((await params).partner)
  if (!partner) return new NextResponse('Not found', { status: 404 })

  // Production only, so previews and local testing never inflate the count.
  if (process.env.VERCEL_ENV === 'production' && isRealClick(request.method, request.headers)) {
    const click = describeClick(partner, new URL(request.url), request.headers)
    after(() => recordPartnerClick(click))
  }

  return NextResponse.redirect(partner.url, {
    status: 302,
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}
