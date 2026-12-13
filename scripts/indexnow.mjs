/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam, Naver…) which pages
 * changed, so they recrawl them within hours instead of weeks.
 *
 *   node scripts/indexnow.mjs            # pages whose sitemap lastmod is in the last 3 days
 *   node scripts/indexnow.mjs --all      # every URL in the sitemap
 *   node scripts/indexnow.mjs --dry      # list what would be sent, send nothing
 *
 * Runs after each production deploy (.github/workflows/indexnow.yml). The key
 * is public by design: it is served at /<key>.txt to prove we own the site.
 */
const SITE = process.env.SITE_URL || 'https://www.astriseducation.in'
const KEY = 'e820c26cc1944025bc029a402f5d5c55'
const DAYS = 3
const all = process.argv.includes('--all')
const dry = process.argv.includes('--dry')

async function text(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'astris-indexnow/1.0' } })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.text()
}

/** [{ loc, lastmod }] from a sitemap or sitemap index, following child sitemaps. */
async function readSitemap(url) {
  const xml = await text(url)
  const blocks = [...xml.matchAll(/<(url|sitemap)>([\s\S]*?)<\/\1>/g)]
  const out = []
  for (const [, kind, body] of blocks) {
    const loc = body.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim()
    const lastmod = body.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim()
    if (!loc) continue
    if (kind === 'sitemap') out.push(...(await readSitemap(loc)))
    else out.push({ loc, lastmod })
  }
  return out
}

const entries = await readSitemap(`${SITE}/sitemap.xml`)
const cutoff = Date.now() - DAYS * 86400_000
const urls = [
  ...new Set(
    entries
      .filter((e) => all || (e.lastmod && Date.parse(e.lastmod) >= cutoff))
      .map((e) => e.loc),
  ),
]

console.log(`${entries.length} URLs in sitemap; sending ${urls.length}${all ? ' (all)' : ` changed in the last ${DAYS} days`}.`)
for (const u of urls) console.log(`  ${u}`)
if (dry || urls.length === 0) process.exit(0)

const host = new URL(SITE).host
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
})
// 200 = received, 202 = received and key check pending. Anything else is a problem.
console.log(`IndexNow answered ${res.status} ${res.statusText}`)
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text())
  process.exit(1)
}
