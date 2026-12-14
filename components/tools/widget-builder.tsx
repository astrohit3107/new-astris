'use client'

import { useMemo, useState } from 'react'

import { embedSnippet } from '@/lib/widget-snippet'

type Place = { slug: string; name: string; region: string }

/** Pick a place, see the widget live, copy the code. */
export default function WidgetBuilder({ places, origin, initial }: { places: Place[]; origin: string; initial: string }) {
  const [slug, setSlug] = useState(initial)
  const [copied, setCopied] = useState(false)
  const place = places.find((p) => p.slug === slug) ?? places[0]

  const code = useMemo(() => embedSnippet(origin, place), [origin, place])

  const regions = Array.from(new Set(places.map((p) => p.region)))

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <label htmlFor="widget-place" className="text-sm font-semibold text-foreground">
          Place
        </label>
        <select
          id="widget-place"
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value)
            setCopied(false)
          }}
          className="mt-2 block w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground"
        >
          {regions.map((r) => (
            <optgroup key={r} label={r}>
              {places
                .filter((p) => p.region === r)
                .map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>

        <label htmlFor="widget-code" className="mt-8 block text-sm font-semibold text-foreground">
          Paste this into your page
        </label>
        <textarea
          id="widget-code"
          readOnly
          value={code}
          rows={7}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 block w-full rounded-xl border border-border bg-foreground/[0.03] p-4 font-mono text-xs leading-relaxed text-foreground"
        />
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(code)
            setCopied(true)
          }}
          className="mt-3 rounded-full bg-foreground px-6 py-2.5 text-sm font-semibold text-background transition hover:opacity-90"
        >
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <p className="mt-3 text-xs text-foreground/55">
          Works in WordPress (Custom HTML block), Wix (Embed code), Google Sites (Embed) and any page where you can add HTML.
        </p>
      </div>

      <div>
        <p className="text-sm font-semibold text-foreground">Preview</p>
        <iframe
          key={place.slug}
          src={`/embed/tonight/${place.slug}`}
          title={`Tonight's sky over ${place.name}`}
          width={320}
          height={470}
          className="mt-2 max-w-full rounded-2xl border-0"
          loading="lazy"
        />
      </div>
    </div>
  )
}
