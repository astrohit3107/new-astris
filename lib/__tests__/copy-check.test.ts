import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BASELINE_PATH, countCopy, scan, type FileCounts } from '@/lib/copy-check'

/**
 * A ratchet on machine-sounding copy. Every file is held to its count in
 * lib/copy-baseline.json: rewrite a page and lower its numbers with
 *   node --experimental-strip-types lib/copy-check.ts --update
 * but a change that adds an em dash or a stock phrase ("premium",
 * "unforgettable", "Whether you're"…) fails here.
 */
const baseline: Record<string, FileCounts> = JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))

describe('copy checker', () => {
  it('ignores comments and catches visible copy', () => {
    const src = `// premium — in a comment\n/* seamless — */\nconst t = 'An unforgettable night — under stars'`
    const c = countCopy(src)
    expect(c.emDash).toBe(1)
    expect(c.hits).toEqual(['unforgettable'])
  })

  it('does not flag words that merely contain a banned one', () => {
    expect(countCopy(`const t = 'premiums elevated-ish unlocked'`).phrases).toBe(0)
  })

  it('no file has more em dashes or stock phrases than its baseline', () => {
    const over: string[] = []
    for (const [file, c] of Object.entries(scan())) {
      const b = baseline[file] ?? { emDash: 0, phrases: 0 }
      if (c.emDash > b.emDash) over.push(`${file}: ${c.emDash} em dashes (baseline ${b.emDash})`)
      if (c.phrases > b.phrases)
        over.push(`${file}: ${c.phrases} stock phrases (baseline ${b.phrases}): ${c.hits.join(', ')}`)
    }
    expect(over).toEqual([])
  })
})
