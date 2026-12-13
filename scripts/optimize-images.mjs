/**
 * Shrinks every image in public/ that is heavier than it needs to be.
 *
 *   node scripts/optimize-images.mjs          # rewrite files in place
 *   node scripts/optimize-images.mjs --dry    # report only
 *
 * Same file name and format, so no page code changes. A file is resized to
 * at most MAX_WIDTH pixels wide, re-encoded, and kept only if the result is
 * at least 10% smaller. Run it after adding photos; the SEO guardrail test
 * fails when an image in public/ is over the size budget.
 */
import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

// sharp ships with Next.js (it powers next/image), so load Next's copy rather
// than adding a dependency.
const sharp = createRequire(createRequire(import.meta.url).resolve('next/package.json'))('sharp')

const ROOT = path.resolve('public')
const MAX_WIDTH = 2000
const MIN_BYTES = 150 * 1024 // smaller files are left alone
const dry = process.argv.includes('--dry')

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) yield* walk(p)
    else if (/\.(jpe?g|png|webp)$/i.test(e.name)) yield p
  }
}

let before = 0
let after = 0
for await (const file of walk(ROOT)) {
  const { size } = await stat(file)
  before += size
  if (size < MIN_BYTES) { after += size; continue }
  const input = await readFile(file)
  // keepIccProfile: photos tagged with a colour profile must look the same.
  const img = sharp(input, { failOn: 'none' }).rotate().keepIccProfile()
  const meta = await img.metadata()
  let pipe = meta.width && meta.width > MAX_WIDTH ? img.resize({ width: MAX_WIDTH }) : img
  const ext = path.extname(file).toLowerCase()
  if (ext === '.png') pipe = pipe.png({ compressionLevel: 9, palette: true, quality: 85 })
  else if (ext === '.webp') pipe = pipe.webp({ quality: 78, effort: 6 })
  else pipe = pipe.jpeg({ quality: 80, mozjpeg: true, progressive: true })
  const out = await pipe.toBuffer()
  if (out.length < size * 0.9) {
    after += out.length
    if (!dry) await writeFile(file, out)
    console.log(`${(size / 1024).toFixed(0).padStart(6)} KB -> ${(out.length / 1024).toFixed(0).padStart(5)} KB  ${path.relative(ROOT, file)}`)
  } else {
    after += size
  }
}
console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB${dry ? ' (dry run)' : ''}`)
