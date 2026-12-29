/**
 * ============================================================================
 *  PARTNER CLICKS: how many people we send to a partner's booking page
 * ============================================================================
 *  Every partner button points at /go/<partner>?from=<button>. That route
 *  records one row in the "Partner Clicks" tab of the booking spreadsheet and
 *  sends the visitor on. "Partner Summary" holds the totals, as formulas.
 *  Both tabs create themselves on the first click.
 *
 *  WHAT THIS MEASURES: clicks, and an approximate count of people per day.
 *  Jaagir's button opens our own enquiry form, whose answers go to a separate
 *  private sheet. Whether a guest went on to book, only the hotel can say.
 *
 *  WHAT IS STORED: no name, contact detail, IP address or raw browser string.
 *  The visitor code is a keyed hash that changes every day, so it separates
 *  two people from one person clicking twice, and cannot follow anyone from
 *  one day to the next.
 * ========================================================================== */

import crypto from 'node:crypto'

import { accessToken } from '@/lib/sheets'

export interface Partner {
  name: string
  /** Where the visitor lands. Built here only, never from user input. */
  url: string
}

/**
 * No Google Ads parameters (gclid, gbraid, gad_*) on these links: they would
 * credit our visitors to the partner's own ad campaign.
 */
export const PARTNERS: Record<string, Partner> = {
  jaagir: {
    name: 'Jaagir Manor',
    // Astris's Google Form, "Jaagir Manor, Dudhwa: stay and stargazing enquiry".
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSdUkM2jkK71AInT1U3q0nVRVJa8wuwYfg14GGHjom7pR8_TGw/viewform',
  },
}

export function getPartner(slug: string): Partner | null {
  return Object.hasOwn(PARTNERS, slug) ? PARTNERS[slug] : null
}

export const CLICKS_TAB = 'Partner Clicks'
export const SUMMARY_TAB = 'Partner Summary'
export const CLICK_COLUMNS = ['Date', 'Time (IST)', 'Partner', 'Page', 'Button', 'Device', 'Visitor code'] as const

export interface PartnerClick {
  date: string
  time: string
  partner: string
  page: string
  button: string
  device: 'Mobile' | 'Tablet' | 'Desktop'
  visitor: string
}

const BOT =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|axios|node-fetch|headless|lighthouse|monitor|gptbot|claude|perplexity/i

/** Crawlers, link previews and browser prefetches are not people clicking. */
export function isRealClick(method: string, headers: Headers): boolean {
  if (method !== 'GET') return false
  const ua = headers.get('user-agent') ?? ''
  if (!ua || BOT.test(ua)) return false
  const purpose = `${headers.get('sec-purpose') ?? ''} ${headers.get('purpose') ?? ''}`
  return !/prefetch|prerender/i.test(purpose) && !headers.has('next-router-prefetch')
}

/** Only short, plain labels reach the sheet. */
function label(value: string | null): string {
  return value && /^[a-z0-9-]{1,40}$/.test(value) ? value : 'unknown'
}

/** The page the button was on, if it was one of ours. */
function pageFrom(referer: string | null, host: string | null): string {
  if (!referer || !host) return 'unknown'
  try {
    const url = new URL(referer)
    return url.host === host ? url.pathname.slice(0, 120) : 'another site'
  } catch {
    return 'unknown'
  }
}

export function deviceFrom(ua: string): PartnerClick['device'] {
  if (/ipad|tablet/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return 'Tablet'
  return /mobi|iphone|android/i.test(ua) ? 'Mobile' : 'Desktop'
}

export function describeClick(partner: Partner, url: URL, headers: Headers, now = new Date()): PartnerClick {
  const ist = new Date(now.getTime() + 330 * 60_000).toISOString()
  const date = ist.slice(0, 10)
  const ua = headers.get('user-agent') ?? ''
  const ip = (headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
  return {
    date,
    time: ist.slice(11, 16),
    partner: partner.name,
    page: pageFrom(headers.get('referer'), headers.get('host')),
    button: label(url.searchParams.get('from')),
    device: deviceFrom(ua),
    visitor: crypto
      .createHmac('sha256', process.env.GOOGLE_PRIVATE_KEY || 'local')
      .update(`${date}|${ip}|${ua}`)
      .digest('hex')
      .slice(0, 10),
  }
}

/* -------------------------------------------------------------------------- *
 *  Writing to the sheet
 * -------------------------------------------------------------------------- */

const C = `'${CLICKS_TAB}'!A:G`
/** Clicks per day, people per day, clicks per page and button. */
export const SUMMARY_FORMULAS: { cell: string; formula: string }[] = [
  {
    cell: 'A1',
    formula: `=QUERY(${C},"select A, C, count(G) where A is not null group by A, C order by A desc label count(G) 'Clicks'",1)`,
  },
  {
    cell: 'E1',
    formula: `=QUERY(UNIQUE(QUERY(${C},"select A, C, G where A is not null",1)),"select Col1, Col2, count(Col3) group by Col1, Col2 order by Col1 desc label count(Col3) 'People (approx.)'",1)`,
  },
  {
    cell: 'I1',
    formula: `=QUERY(${C},"select C, D, E, count(G) where A is not null group by C, D, E order by count(G) desc label count(G) 'Clicks'",1)`,
  },
]

async function call(token: string, path: string, body: unknown, method = 'POST'): Promise<Response> {
  return fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}${path}`,
    {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  )
}

const addTab = (title: string) => ({ requests: [{ addSheet: { properties: { title } } }] })

/** First click ever: make the two tabs. Losing a race to another click is fine. */
async function createTabs(token: string): Promise<void> {
  if ((await call(token, ':batchUpdate', addTab(CLICKS_TAB))).ok) {
    const range = encodeURIComponent(`${CLICKS_TAB}!A1:G1`)
    await call(token, `/values/${range}?valueInputOption=RAW`, { values: [CLICK_COLUMNS] }, 'PUT')
  }
  if ((await call(token, ':batchUpdate', addTab(SUMMARY_TAB))).ok) {
    await call(token, '/values:batchUpdate', {
      valueInputOption: 'USER_ENTERED',
      data: SUMMARY_FORMULAS.map(({ cell, formula }) => ({ range: `${SUMMARY_TAB}!${cell}`, values: [[formula]] })),
    })
  }
}

/** Never throws: a visitor's click must not depend on a spreadsheet. */
export async function recordPartnerClick(click: PartnerClick): Promise<boolean> {
  try {
    const token = await accessToken()
    if (!token) {
      console.error('[partner-clicks] not recorded: Google Sheets is not configured')
      return false
    }
    const row = [click.date, click.time, click.partner, click.page, click.button, click.device, click.visitor]
    // RAW, so nothing in a row can ever be read as a formula.
    const path =
      `/values/${encodeURIComponent(`${CLICKS_TAB}!A:G`)}:append` +
      `?valueInputOption=RAW&insertDataOption=INSERT_ROWS`

    let res = await call(token, path, { values: [row] })
    if (res.status === 400) {
      // Sheets answers 400 when the tab does not exist yet.
      await createTabs(token)
      res = await call(token, path, { values: [row] })
    }
    if (!res.ok) console.error('[partner-clicks] not recorded', res.status, (await res.text()).slice(0, 200))
    return res.ok
  } catch (e) {
    console.error('[partner-clicks] exception', String(e).slice(0, 160))
    return false
  }
}
