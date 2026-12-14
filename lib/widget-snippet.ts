/**
 * The code people paste to embed the tonight's-sky widget. Shared by the
 * widget builder (a client component) and the tests, so it has no imports.
 * The credit link sits outside the iframe: links inside a frame belong to our
 * own page and do nothing for the page that embeds it.
 */
export function embedSnippet(origin: string, place: { slug: string; name: string }): string {
  return [
    `<iframe src="${origin}/embed/tonight/${place.slug}" title="Tonight's sky over ${place.name}" width="320" height="470" style="border:0;border-radius:16px;max-width:100%" loading="lazy"></iframe>`,
    `<p style="font:12px/1.4 sans-serif;margin:6px 0 0"><a href="${origin}/stargazing-calendar/${place.slug}">Tonight's sky over ${place.name}</a> from Astris Space</p>`,
  ].join('\n')
}
