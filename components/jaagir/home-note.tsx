import Link from 'next/link'

import { PHOTOS, STAY_PATH, STORY_PATH } from '@/lib/jaagir-data'

/**
 * A quiet homepage note about Jaagir Manor. It sits by the partner logos but not
 * among them: those are organisations we ran sessions for, and Jaagir runs its own.
 */
export default function JaagirNote() {
  const p = PHOTOS.milkyWay
  return (
    <section aria-labelledby="jaagir-heading" className="border-t border-border bg-background py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-14 lg:px-8">
        <figure>
          <img
            src={p.src}
            alt={p.alt}
            width={p.width}
            height={p.height}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full rounded-xl border border-border object-cover object-[50%_38%]"
          />
          <figcaption className="mt-2.5 text-xs text-foreground/60">Composite image. {p.credit}</figcaption>
        </figure>
        <div>
          <h2
            id="jaagir-heading"
            className="max-w-xl text-balance text-2xl font-semibold leading-tight tracking-[-0.01em] text-foreground sm:text-3xl"
          >
            Stargazing at Jaagir Manor, Dudhwa
          </h2>
          <p className="mt-4 max-w-xl text-pretty text-[17px] leading-[1.7] text-foreground/70">
            An old hunting lodge beside Dudhwa National Park now has its own telescope, its own resident astronomer and three
            night-sky sessions for guests. We are proud to be its astronomy curation partner.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px] font-semibold">
            <Link href={STORY_PATH} className="text-foreground underline decoration-accent underline-offset-4 hover:text-accent">
              Read the story
            </Link>
            <Link href={STAY_PATH} className="text-foreground underline decoration-accent underline-offset-4 hover:text-accent">
              See the stay and sessions
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
