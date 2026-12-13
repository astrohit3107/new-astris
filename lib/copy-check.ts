/**
 * Finds the phrases that make copy read as machine-written: stock adjectives
 * ("premium", "seamless", "unforgettable"), stock openers ("Whether you're"),
 * and em dashes. Comments and import lines are skipped, so only text a
 * visitor can see is counted (plus strings in data files, which is where
 * most of the copy lives).
 *
 *   node --experimental-strip-types lib/copy-check.ts           # report by file
 *   node --experimental-strip-types lib/copy-check.ts --update  # lower the baseline after a rewrite
 *
 * lib/__tests__/copy-check.test.ts holds every file to its baseline in
 * lib/copy-baseline.json: counts may go down, never up, and new files start
 * at zero.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

/** Lower-case; matched as whole words. Keep the list short and defensible. */
export const BANNED: string[] = [
  'premium',
  'seamless',
  'seamlessly',
  'unparalleled',
  'unforgettable',
  'breathtaking',
  'transformative',
  'transforming',
  'cutting-edge',
  'world-class',
  'state-of-the-art',
  'elevate',
  'elevated',
  'embark',
  'unlock',
  'unlocks',
  'delve',
  'tapestry',
  'bespoke',
  'curated',
  'nestled',
  'boasts',
  'game-changer',
  'revolutionize',
  'revolutionise',
  'holistic',
  'synergy',
  'look no further',
  "whether you're",
  'whether you are',
  'in today\u2019s',
  "in today's",
  'like never before',
  'once-in-a-lifetime',
  'magical',
]

const ROOTS = ['app', 'components', 'lib']
const SKIP = /(__tests__|\.test\.|copy-check\.ts$|astronomy\/(?!.*content))/

export interface FileCounts {
  emDash: number
  phrases: number
}

/** Remove comments and import lines so only shipped strings and JSX text remain. */
export function stripCode(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')
    .replace(/^\s*import .*$/gm, '')
}

const phraseRes = BANNED.map(
  (w) => new RegExp(`(?<![\\w-])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019]")}(?![\\w-])`, 'gi'),
)

export function countCopy(src: string): FileCounts & { hits: string[] } {
  const text = stripCode(src)
  const emDash = (text.match(/\u2014/g) ?? []).length
  const hits: string[] = []
  for (const re of phraseRes) for (const m of text.matchAll(re)) hits.push(m[0].toLowerCase())
  return { emDash, phrases: hits.length, hits }
}

function* walk(dir: string): Generator<string> {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) yield* walk(p)
    else if (/\.(tsx?|mdx?)$/.test(e.name) && !SKIP.test(p)) yield p
  }
}

export function scan(root = process.cwd()): Record<string, FileCounts & { hits: string[] }> {
  const out: Record<string, FileCounts & { hits: string[] }> = {}
  for (const r of ROOTS)
    for (const f of walk(path.join(root, r))) {
      const c = countCopy(readFileSync(f, 'utf8'))
      if (c.emDash || c.phrases) out[path.relative(root, f)] = c
    }
  return out
}

export const BASELINE_PATH = 'lib/copy-baseline.json'

// CLI
if (process.argv[1] && /copy-check\.ts$/.test(process.argv[1])) {
  const res = scan()
  const files = Object.entries(res).sort((a, b) => b[1].emDash + b[1].phrases * 5 - (a[1].emDash + a[1].phrases * 5))
  let dashes = 0
  let phrases = 0
  for (const [f, c] of files) {
    dashes += c.emDash
    phrases += c.phrases
    console.log(`${String(c.emDash).padStart(4)} \u2014  ${String(c.phrases).padStart(3)} phrases  ${f}${c.hits.length ? `  (${[...new Set(c.hits)].join(', ')})` : ''}`)
  }
  console.log(`\nTotal: ${dashes} em dashes, ${phrases} stock phrases in ${files.length} files.`)
  if (process.argv.includes('--update')) {
    const base: Record<string, FileCounts> = {}
    for (const [f, c] of files) base[f] = { emDash: c.emDash, phrases: c.phrases }
    writeFileSync(BASELINE_PATH, JSON.stringify(base, null, 2) + '\n')
    console.log(`Baseline written to ${BASELINE_PATH}.`)
  }
}
