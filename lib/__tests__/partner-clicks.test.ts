import crypto from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const pending: Promise<unknown>[] = []
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (fn: () => Promise<unknown>) => pending.push(fn()),
}))

import { GET } from '@/app/go/[partner]/route'
import { contactEventFor } from '@/lib/analytics'
import { CLICK_COLUMNS, describeClick, deviceFrom, PARTNERS } from '@/lib/partner-clicks'

/** The /go/<partner> redirect. fetch is mocked, so no real sheet is touched. */

const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
const HOST = 'www.astriseducation.in'
const fetchMock = vi.fn()
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })

function click(path = '/go/jaagir?from=story-end', headers: Record<string, string> = {}, method = 'GET') {
  const request = new Request(`https://${HOST}${path}`, {
    method,
    headers: { 'user-agent': PHONE, host: HOST, 'x-forwarded-for': '203.0.113.7', ...headers },
  })
  const partner = path.split('/')[2].split('?')[0]
  return GET(request, { params: Promise.resolve({ partner }) })
}

const settle = () => Promise.all(pending.splice(0))
const appends = () => fetchMock.mock.calls.filter(([url]) => String(url).includes(':append'))

beforeEach(() => {
  const { privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  })
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('GOOGLE_SHEET_ID', 'test-sheet')
  vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL', 'test@example.com')
  vi.stubEnv('GOOGLE_PRIVATE_KEY', privateKey)
  fetchMock.mockReset()
  fetchMock.mockImplementation(async (url: string) =>
    String(url).includes('oauth2') ? json({ access_token: 't', expires_in: 3600 }) : json({})
  )
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('partner links', () => {
  it('sends the visitor to our Google Form, with no ad ids', async () => {
    const res = await click()
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe(PARTNERS.jaagir.url)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(PARTNERS.jaagir.url).toMatch(/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]{56}\/viewform$/)
    for (const { url } of Object.values(PARTNERS)) {
      expect(url).not.toMatch(/gclid|gbraid|wbraid|gad_/)
    }
  })

  it('refuses unknown partners, including inherited object keys', async () => {
    expect((await click('/go/nobody')).status).toBe(404)
    expect((await click('/go/constructor')).status).toBe(404)
  })

  it('records one row per click, without the IP address or browser string', async () => {
    await click(undefined, { referer: `https://${HOST}/stories/jaagir-manor-dudhwa?utm=x` })
    await settle()
    expect(appends()).toHaveLength(1)
    const [url, init] = appends()[0]
    expect(url).toContain('valueInputOption=RAW')
    const row = JSON.parse(init.body).values[0]
    expect(row).toHaveLength(CLICK_COLUMNS.length)
    expect(row.slice(2, 6)).toEqual(['Jaagir Manor', '/stories/jaagir-manor-dudhwa', 'story-end', 'Mobile'])
    expect(init.body).not.toContain('203.0.113.7')
    expect(init.body).not.toContain('Mozilla')
  })

  it('creates the tabs on the first ever click, then records it', async () => {
    let first = true
    fetchMock.mockImplementation(async (url: string) => {
      if (String(url).includes('oauth2')) return json({ access_token: 't', expires_in: 3600 })
      if (String(url).includes(':append') && first) {
        first = false
        return new Response('Unable to parse range', { status: 400 })
      }
      return json({})
    })
    await click()
    await settle()
    expect(appends()).toHaveLength(2)
    const bodies = fetchMock.mock.calls.map(([, init]) => String(init?.body))
    expect(bodies.some((b) => b.includes('"title":"Partner Clicks"'))).toBe(true)
    expect(bodies.some((b) => b.includes('"title":"Partner Summary"'))).toBe(true)
  })

  it('still redirects when the sheet is down', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fetchMock.mockRejectedValue(new Error('offline'))
    expect((await click()).status).toBe(302)
    await expect(settle()).resolves.toEqual([false])
  })

  it('does not count bots, prefetches, HEAD requests or non-production visits', async () => {
    await click(undefined, { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' })
    await click(undefined, { 'user-agent': 'WhatsApp/2.24' })
    await click(undefined, { 'sec-purpose': 'prefetch' })
    await click(undefined, {}, 'HEAD')
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect((await click()).status).toBe(302)
    expect(pending).toHaveLength(0)
  })

  it('keeps junk labels and other sites out of the sheet', () => {
    const c = describeClick(
      PARTNERS.jaagir,
      new URL(`https://${HOST}/go/jaagir?from==IMPORTXML("x")`),
      new Headers({ host: HOST, referer: 'https://example.com/private?q=1' })
    )
    expect(c.button).toBe('unknown')
    expect(c.page).toBe('another site')
  })

  it('gives one person one code per day, dated in IST', () => {
    const at = (iso: string, ip = '203.0.113.7') =>
      describeClick(PARTNERS.jaagir, new URL(`https://${HOST}/go/jaagir`), new Headers({ 'x-forwarded-for': ip }), new Date(iso))
    expect(at('2026-12-25T19:00:00Z').date).toBe('2026-12-26')
    expect(at('2026-12-25T05:00:00Z').visitor).toBe(at('2026-12-25T10:00:00Z').visitor)
    expect(at('2026-12-25T05:00:00Z').visitor).not.toBe(at('2026-12-26T05:00:00Z').visitor)
    expect(at('2026-12-25T05:00:00Z').visitor).not.toBe(at('2026-12-25T05:00:00Z', '203.0.113.8').visitor)
  })

  it('reads device type and fires the analytics event', () => {
    expect(deviceFrom('Mozilla/5.0 (Linux; Android 16; SM-X910) Safari')).toBe('Tablet')
    expect(deviceFrom('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('Desktop')
    expect(contactEventFor('/go/jaagir?from=story-end')).toBe('partner_click')
  })
})
