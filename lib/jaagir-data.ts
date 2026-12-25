/**
 * ============================================================================
 *  JAAGIR MANOR, DUDHWA: FACTS SHARED BY THE STORY AND THE STAY PAGE
 * ============================================================================
 *  ROLES, AND THE WORDING THAT GOES WITH THEM
 *    Jaagir Manor hosts and runs every astronomy session, with its own
 *    resident astronomer. Astris Space is its astronomy curation partner:
 *    equipment, installation, staff training and session design. Never write
 *    that Astris runs or hosts sessions there.
 *
 *  SOURCES
 *    Cosmic Canopy sessions, prices   Jaagir's printed menu, 25 Dec 2026
 *    Rooms, dining, experiences       seleqtionshotels.com, 25 Dec 2026
 *    Coordinates, airport distance    the hotel's own address record
 *    Owner                            IHCL press release, January 2023
 *    PIN code                         left out: the hotel's site gives both
 *                                     262902 and 262904
 *    Sky brightness                   Light Pollution Atlas, 2025 data. It is
 *      a model of the sky overhead, not a reading, and its author asks that
 *      it is not described as a Bortle class.
 *
 *  PRIVATE: guest names, comments, guest numbers and revenue are never shown.
 * ========================================================================== */

export const STORY_PATH = '/stories/jaagir-manor-dudhwa'
export const STAY_PATH = '/stays/jaagir-manor-dudhwa'
export const JAAGIR_UPDATED = '2026-12-25'

/** `from` names the button, so the click sheet shows which one was used. */
export const bookHref = (from: string) => `/go/jaagir?from=${from}`

const IMG = '/partners/jaagir'

export interface Photo {
  src: string
  width: number
  height: number
  alt: string
  caption: string
  credit: string
}

const HOTEL = 'Photo: Jaagir Manor, Dudhwa / IHCL SeleQtions'
const JAAGIR = 'Photo: Jaagir Manor'

export const PHOTOS = {
  starField: {
    src: `${IMG}/star-field-9-november.jpg`,
    width: 1500,
    height: 1979,
    alt: 'Orion, Aldebaran and the Pleiades above a dark line of trees at Jaagir Manor',
    caption:
      'Orion rising on his side at 10:01 pm on 9 November 2026. The deer’s head is the small knot of stars just above orange Betelgeuse, left of centre. Taken on a phone.',
    credit: JAAGIR,
  },
  starTrails: {
    src: `${IMG}/star-trails-north.jpg`,
    width: 1400,
    height: 1595,
    alt: 'Star trails forming circles around the Pole Star above trees at Jaagir Manor',
    caption: 'Star trails around the Pole Star. The small bright dash at the centre of the circles is Polaris.',
    credit: JAAGIR,
  },
  redLight: {
    src: `${IMG}/telescope-red-light.jpg`,
    width: 1500,
    height: 1123,
    alt: 'A telescope on a tripod beside a table and chairs, lit only by red light',
    caption: 'The observing deck, set up for the night. Red light lets eyes stay adjusted to the dark.',
    credit: JAAGIR,
  },
  mudit: {
    src: `${IMG}/mudit-verma.jpg`,
    width: 990,
    height: 788,
    alt: 'Mudit Verma standing beside a Celestron telescope, lit by red light',
    caption: 'Mudit Verma, resident astronomer at Jaagir Manor.',
    credit: JAAGIR,
  },
  milkyWay: {
    src: `${IMG}/milky-way-villa.jpg`,
    width: 853,
    height: 1280,
    alt: 'The Milky Way above a lit, thatched villa on stilts, with a wooden walkway leading to it',
    // Two images blended, confirmed 25 Dec 2026: keep the label.
    // Checked with astronomy-engine for 28.5 N: the galactic centre is above 15 degrees
    // by about 9 pm in June, and at nightfall from July to October.
    caption: 'The Milky Way above a stilted villa (composite image). Its bright centre is an evening sight from about June to October.',
    credit: JAAGIR,
  },
  safari: {
    src: `${IMG}/safari.jpg`,
    width: 1600,
    height: 1147,
    alt: 'Two guests standing in an open safari jeep on a forest track',
    caption: 'A safari drive through the forest.',
    credit: HOTEL,
  },
  dining: {
    src: `${IMG}/dining.jpg`,
    width: 1600,
    height: 1131,
    alt: 'Candlelit tables on a terrace under a large tree in the evening',
    caption: 'Dinner outdoors.',
    credit: HOTEL,
  },
  pool: {
    src: `${IMG}/pool.jpg`,
    width: 1600,
    height: 1147,
    alt: 'An outdoor pool surrounded by trees, with a wooden watchtower behind',
    caption: 'The pool, with the machan behind it.',
    credit: HOTEL,
  },
  brickVilla: {
    src: `${IMG}/brick-villa.jpg`,
    width: 1600,
    height: 1067,
    alt: 'A tall brick-walled villa interior with a staircase, sofas and a four-poster bed',
    caption: 'Inside a Brick Villa.',
    credit: HOTEL,
  },
} satisfies Record<string, Photo>

/** Modelled brightness overhead. `glow` is artificial light as a multiple of a natural sky. */
export const SKY = {
  year: 2025,
  source: 'https://djlorenz.github.io/astronomy/lp/',
  rows: [
    { place: 'Inside Dudhwa National Park', mag: 21.58, glow: 0.47 },
    { place: 'Jaagir Manor', mag: 21.24, glow: 1.02 },
    { place: 'Central Lucknow', mag: 17.91, glow: 42.3 },
    { place: 'Central Delhi', mag: 17.39, glow: 69.0 },
  ],
} as const

export interface CanopySession {
  name: string
  price: number
  per: string
  duration: string
  iso: string
  detail: string
}

export const COSMIC_CANOPY: CanopySession[] = [
  {
    name: 'Sky Tour',
    price: 4750,
    per: 'per person',
    duration: '45 minutes',
    iso: 'PT45M',
    detail: 'Constellations and star clusters through the telescope, a portrait under the stars, and a close look at the Moon or the planets.',
  },
  {
    name: 'Junior Navigator',
    price: 2400,
    per: 'per child, under 16',
    duration: '45 minutes',
    iso: 'PT45M',
    detail: 'Star hunting with a laser pointer, time at the telescope controls, and room for every question that starts with “what if”.',
  },
  {
    name: 'Deep Space Explorist',
    price: 7650,
    per: 'per person',
    duration: '1.5 hours',
    iso: 'PT1H30M',
    detail: 'Nebulae, galaxies and lesser-known star patterns, with the science and the stories behind them.',
  },
]

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

export const HOTEL_INFO = {
  name: 'Jaagir Manor, Dudhwa - IHCL SeleQtions',
  url: 'https://www.seleqtionshotels.com/en-in/hotels/jaagir-manor-dudhwa',
  phone: '+91 98715 55141',
  email: 'book.jaagirmanor@seleqtionshotels.com',
  street: 'Bikram Ban Farms, P.O. Bam Nagar',
  town: 'Palia Kalan',
  district: 'Lakhimpur Kheri',
  state: 'Uttar Pradesh',
  latitude: 28.5029,
  longitude: 80.5108,
} as const

export interface Faq {
  question: string
  answer: string
}

export const STORY_FAQS: Faq[] = [
  {
    question: 'Is Dudhwa good for stargazing?',
    answer:
      'Yes. In the 2025 Light Pollution Atlas, the sky over Jaagir Manor, on the edge of Dudhwa National Park, is modelled at 21.24 magnitudes per square arcsecond. That is about 35 times darker than central Delhi and about 21 times darker than central Lucknow.',
  },
  {
    question: 'What can you see in the night sky at Dudhwa in winter?',
    answer:
      'From November to February the evening sky holds Krittika (the Pleiades), Rohini (Aldebaran), Mrigashira in Orion, the Orion Nebula and Sirius. Magha (Regulus) joins them late in the evening in January and by nightfall in March.',
  },
  {
    question: 'Who runs the astronomy sessions at Jaagir Manor?',
    answer:
      'Jaagir Manor does, led by its resident astronomer, Mudit Verma. Astris Space is the astronomy curation partner: we handled the equipment, installation, staff training and session design.',
  },
  {
    question: 'Can another hotel or resort set up something similar?',
    answer:
      'Yes, if it has a reasonably dark sky, an open spot away from lights and staff who want to learn. Astris does this work through its AstroTrain programme. Send us your location and we will tell you honestly what the sky there can support.',
  },
]

export const STAY_FAQS: Faq[] = [
  {
    question: 'What is the Cosmic Canopy?',
    answer:
      'It is Jaagir Manor’s own astronomy programme. There are three sessions: Sky Tour (₹4,750 per person, 45 minutes), Junior Navigator (₹2,400 per child under 16, 45 minutes) and Deep Space Explorist (₹7,650 per person, 1.5 hours).',
  },
  {
    question: 'Which nights are best for stargazing at Dudhwa?',
    answer:
      'The nights around a new Moon are the darkest, so choose those for nebulae and galaxies. If you mainly want to see the Moon, come around first quarter. Cloud and winter mist can close the view on any night, so ask the hotel what happens if the sky does not clear.',
  },
  {
    question: 'How do I reach Jaagir Manor?',
    answer:
      'The hotel is at Bikram Ban Farms in Palia Kalan, Lakhimpur Kheri district. It lists Lucknow airport at about 240 km, and Palia Kalan railway station and Bareilly airport as other ways in. The hotel can arrange a car from Lucknow airport at extra cost.',
  },
  {
    question: 'Do I book with Astris or with the hotel?',
    answer:
      'With the hotel, for both your stay and your astronomy session. Our booking button opens Jaagir Manor’s page on the IHCL SeleQtions website. Astris does not take bookings or payments for Jaagir Manor.',
  },
]
