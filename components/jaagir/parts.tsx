import * as Astronomy from 'astronomy-engine'

import { bookHref, SKY, type Faq, type Photo } from '@/lib/jaagir-data'

/** Pieces shared by the Jaagir Manor story and stay page. */

export function PhotoFigure({ photo, className = '', ratio }: { photo: Photo; className?: string; ratio?: string }) {
  return (
    <figure className={className}>
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        className={`w-full rounded-xl border border-border object-cover ${ratio ?? ''}`}
      />
      <figcaption className="mt-3 text-sm leading-relaxed text-foreground/60">
        {photo.caption} <span className="text-foreground/50">{photo.credit}</span>
      </figcaption>
    </figure>
  )
}

/** A plain <a>, not next/link: a prefetch would look like a click. */
export function BookButton({ from, label = 'Book your stay', onDark = false }: { from: string; label?: string; onDark?: boolean }) {
  return (
    <a
      href={bookHref(from)}
      target="_blank"
      rel="nofollow noopener"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
        onDark
          ? 'bg-white text-black hover:bg-[var(--av-gold)]'
          : 'bg-foreground text-background hover:bg-accent hover:text-accent-foreground'
      }`}
    >
      {label}
      <span aria-hidden="true">→</span>
      <span className="sr-only">(opens the hotel website in a new tab)</span>
    </a>
  )
}

const glowText = (g: number) => (g < 1.5 ? `${g.toFixed(1)} times` : `${Math.round(g)} times`)

export function SkyTable() {
  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-left text-[15px]">
          <caption className="sr-only">Modelled night-sky brightness overhead, {SKY.year}</caption>
          <thead>
            <tr className="bg-foreground/[0.03] text-xs font-semibold text-foreground/60">
              <th scope="col" className="border-b border-border px-3 py-3 sm:px-4">Place</th>
              <th scope="col" className="border-b border-border px-3 py-3 sm:px-4">Brightness overhead, mag/arcsec² (higher is darker)</th>
              <th scope="col" className="border-b border-border px-3 py-3 sm:px-4">Artificial light, compared with a natural sky</th>
            </tr>
          </thead>
          <tbody>
            {SKY.rows.map((r) => {
              const here = r.place === 'Jaagir Manor'
              return (
                <tr key={r.place} className={`border-b border-border last:border-b-0 ${here ? 'bg-accent/[0.08]' : ''}`}>
                  <th scope="row" className={`px-3 py-3.5 sm:px-4 text-foreground ${here ? 'font-semibold' : 'font-medium'}`}>{r.place}</th>
                  <td className="px-3 py-3.5 sm:px-4 tabular-nums text-foreground/75">{r.mag.toFixed(2)}</td>
                  <td className="px-3 py-3.5 sm:px-4 tabular-nums text-foreground/75">{glowText(r.glow)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-foreground/60">
        Source:{' '}
        <a href={SKY.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
          David Lorenz, Light Pollution Atlas
        </a>
        , {SKY.year} data. These are modelled values for the sky directly overhead, not readings taken on site.
      </p>
    </div>
  )
}

const DAY = 86_400_000

/** The next new Moons, computed. The pages rebuild daily, so this never goes stale. */
export function nextNewMoons(count: number, from = new Date()): { newMoon: Date; label: string }[] {
  const out: { newMoon: Date; label: string }[] = []
  let cursor = from
  const fmt = (d: Date, year = false) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata', ...(year && { year: 'numeric' }) })
  while (out.length < count) {
    const newMoon = Astronomy.SearchMoonPhase(0, cursor, 40)!.date
    out.push({
      newMoon,
      label: `${fmt(new Date(newMoon.getTime() - 3 * DAY))} to ${fmt(new Date(newMoon.getTime() + 3 * DAY), true)}`,
    })
    cursor = new Date(newMoon.getTime() + DAY)
  }
  return out
}

export function DarkNights() {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {nextNewMoons(4).map((m) => (
        <li key={m.label} className="py-3 text-[17px] tabular-nums text-foreground/80">{m.label}</li>
      ))}
    </ul>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {faqs.map((f) => (
        <div key={f.question} className="py-6">
          <dt className="text-base font-semibold text-foreground">{f.question}</dt>
          <dd className="mt-2.5 text-pretty text-[16px] leading-[1.7] text-foreground/70">{f.answer}</dd>
        </div>
      ))}
    </dl>
  )
}

export const faqJsonLd = (url: string, faqs: Faq[]) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
})
