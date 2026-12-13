import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { ImageResponse } from 'next/og'

/**
 * Social preview cards (1200×630), shared by the guides and the calendar.
 *
 * Until 14 Dec 2026 every guide and calendar page shared the logo as its
 * preview, so a link posted to WhatsApp or LinkedIn looked the same whatever
 * the page. Each card now carries the page's own title, over one of our own
 * photos for its topic when there is one. Rendered at build time.
 */
export const OG_SIZE = { width: 1200, height: 630 }

/** Topic photo per guide cluster (JPEG only: the renderer cannot read WebP). */
const CLUSTER_PHOTO: Record<string, string> = {
  stargazing: 'nakshatraalay/hero-milkyway.jpg',
  'astro-tourism': 'hero/ladakh.jpg',
  astrophotography: 'astroventure-assets/astrophotography-real/orion-nebula-m42.jpg',
  'astronomy-club': 'programs/astroed-students.jpeg',
  'astronomy-education': 'programs/astroed-students.jpeg',
  'resort-astronomy': 'programs/astrotrain-resort.jpeg',
  'astronomy-stays': 'hero/telescopes.jpg',
}

async function photoDataUrl(rel: string | undefined): Promise<string | null> {
  if (!rel) return null
  try {
    const buf = await readFile(path.join(process.cwd(), 'public', rel))
    return `data:image/jpeg;base64,${buf.toString('base64')}`
  } catch {
    return null // a missing photo falls back to the drawn sky
  }
}

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: (i * 397) % 1200,
  y: (i * 211 + (i % 7) * 37) % 630,
  r: i % 9 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.2,
  o: 0.3 + ((i * 13) % 60) / 100,
}))

/**
 * The same card as a JPEG. Photo cards come out of the renderer as 1–1.5 MB
 * PNGs, too heavy for WhatsApp previews; as JPEGs they are about a tenth of
 * that. Uses the sharp that ships with Next.js (cards render at build time).
 */
export async function ogCardJpeg(opts: Parameters<typeof ogCard>[0]): Promise<Response> {
  const png = Buffer.from(await (await ogCard(opts)).arrayBuffer())
  const req = createRequire(path.join(process.cwd(), 'package.json'))
  const sharp = createRequire(req.resolve('next/package.json'))('sharp')
  const jpeg: Buffer = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  return new Response(new Uint8Array(jpeg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400, immutable' },
  })
}

export async function ogCard({
  eyebrow,
  title,
  subtitle,
  cluster,
}: {
  eyebrow: string
  title: string
  subtitle?: string
  cluster?: string
}) {
  const photo = await photoDataUrl(cluster ? CLUSTER_PHOTO[cluster] : undefined)
  const titleSize = title.length > 48 ? 58 : title.length > 32 ? 66 : 76

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: 'linear-gradient(135deg, #050B1F 0%, #0E1A3A 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            width={1200}
            height={630}
            style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, objectFit: 'cover' }}
          />
        ) : (
          STARS.map((s, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: s.x,
                top: s.y,
                width: s.r * 2,
                height: s.r * 2,
                borderRadius: 999,
                background: '#FFFFFF',
                opacity: s.o,
              }}
            />
          ))
        )}
        {/* Darken the left two thirds so the title reads on any photo. */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            background: 'linear-gradient(90deg, rgba(5,11,31,0.94) 0%, rgba(5,11,31,0.82) 55%, rgba(5,11,31,0.35) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 0,
            bottom: 0,
            width: 820,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ color: '#E8C06A', fontSize: 24, fontWeight: 700, letterSpacing: 5, textTransform: 'uppercase' }}>
            {eyebrow}
          </div>
          <div style={{ color: '#FFFFFF', fontSize: titleSize, fontWeight: 800, lineHeight: 1.08, marginTop: 20 }}>
            {title}
          </div>
          {subtitle ? (
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 28, lineHeight: 1.35, marginTop: 22 }}>{subtitle}</div>
          ) : null}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 80,
            bottom: 44,
            display: 'flex',
            color: 'rgba(255,255,255,0.7)',
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          Astris Space · astriseducation.in
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
