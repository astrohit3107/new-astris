/**
 * Helpers the Hindi content files use. Kept apart from lib/seo/hindi.ts,
 * which imports those files, so there is no import cycle.
 */
import { getGuide } from '@/lib/seo/registry'

/** Pull a calculated table out of the English guide, for translating its labels. */
export function englishTable(enSlug: string, headingStartsWith: string) {
  const s = getGuide(enSlug)?.sections.find((x) => x.kind === 'table' && x.heading.startsWith(headingStartsWith))
  return s && s.kind === 'table' ? s : undefined
}

export const MONTHS_HI: Record<string, string> = {
  January: 'जनवरी', February: 'फ़रवरी', March: 'मार्च', April: 'अप्रैल', May: 'मई', June: 'जून',
  July: 'जुलाई', August: 'अगस्त', September: 'सितंबर', October: 'अक्टूबर', November: 'नवंबर', December: 'दिसंबर',
}
