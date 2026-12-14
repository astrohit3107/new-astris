/**
 * The fixed words on a guide page, in each language the guides are published
 * in. The guide's own text lives in its content file; these are the labels
 * around it.
 */
export interface GuideUi {
  lang: 'en' | 'hi'
  locale: string
  guides: string
  by: string
  updated: string
  commonQuestions: string
  relevantExperiences: string
  relatedGuides: string
  partOf: (cluster: string) => string
  allGuides: string
  lastReviewed: string
  /** Link to the same page in the other language. */
  otherLanguage: string
}

export const UI_EN: GuideUi = {
  lang: 'en',
  locale: 'en-IN',
  guides: 'Guides',
  by: 'By',
  updated: 'Updated',
  commonQuestions: 'Common questions',
  relevantExperiences: 'Relevant Astris experiences',
  relatedGuides: 'Related guides',
  partOf: (c) => `Part of the ${c.toLowerCase()} guides`,
  allGuides: 'All Astris guides',
  lastReviewed: 'Last reviewed',
  otherLanguage: 'हिंदी में पढ़ें',
}

export const UI_HI: GuideUi = {
  lang: 'hi',
  locale: 'hi-IN',
  guides: 'गाइड',
  by: 'लेखक:',
  updated: 'अपडेट',
  commonQuestions: 'अक्सर पूछे जाने वाले सवाल',
  relevantExperiences: 'Astris के अनुभव',
  relatedGuides: 'और गाइड',
  partOf: () => 'Astris हिंदी गाइड',
  allGuides: 'सभी गाइड (अंग्रेज़ी में)',
  lastReviewed: 'आख़िरी समीक्षा',
  otherLanguage: 'Read in English',
}

/** Roles as shown in a Hindi byline. Names stay as the founders write them. */
export const ROLE_HI: Record<string, string> = {
  'Founder and Director': 'संस्थापक और निदेशक',
  'Co-founder and CEO': 'सह-संस्थापक और CEO',
}
