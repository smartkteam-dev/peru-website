import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

export const CITIES = ['lima', 'cusco', 'arequipa'] as const;
export const CATEGORIES = [
  'restaurants',
  'cafes',
  'bars',
  'dry-cleaners',
  'pharmacies',
  'coworking',
  'sights',
] as const;

export const STYLE_KEYS = ['history', 'romantic', 'adventure', 'solo'] as const;

// ── Traveller-type plans: a curated 1-day plan per city and style ──
const plans = defineCollection({
  loader: glob({ base: './src/content/plans', pattern: '**/*.md' }),
  schema: z.object({
    city: z.enum(CITIES),
    style: z.enum(STYLE_KEYS),
    title: z.string(),
    summary: z.string(),
    // Overview tiles shown above the plan; ids match the <section id> of each option in the body.
    options: z.array(z.object({ id: z.string(), title: z.string(), time: z.string() })).default([]),
    draft: z.boolean().default(false),
  }),
});

// ── Chapter I · Discover: national content, NOT tied to the three launch cities ──
// `place` is wherever it really happens (e.g. Puno for Candelaria).
// `nearbyCity` only links to directory listings when the place is within a covered city.
const discoverBase = {
  title: z.string(),
  summary: z.string(),
  image: z.string().optional(), // a full URL or a local path such as /images/history/caral.webp
  region: z.string(), // Peruvian region, e.g. "Puno"
  place: z.string().optional(), // town / site, e.g. "Lake Titicaca"
  nearbyCity: z.enum(CITIES).optional(),
  body: z.string().optional(),
};

// Destinations are curated: each one is researched (English sources only), credited and written in the
// site's voice. Leave a field out until it is sourced; the page hides empty parts.
const destinations = defineCollection({
  loader: file('src/data/destinations.json'),
  schema: z.object({
    ...discoverBase,
    altitude: z.string().optional(),
    area: z.string().optional(), // regional group on the Destinations page, e.g. "Cusco & the Sacred Valley"
    order: z.number().default(99), // position within its group
    // UNESCO World Heritage listing, when there is one. `ref` is the number in whc.unesco.org/en/list/<ref>/.
    unesco: z
      .object({
        name: z.string(), // the official listed name
        year: z.number().int(),
        extended: z.number().int().optional(),
        type: z.enum(['Cultural', 'Natural', 'Mixed']),
        ref: z.number().int(),
        inDanger: z.boolean().default(false),
        shared: z.string().optional(), // transboundary: "Shared with Argentina, Bolivia, ..."
        why: z.string(), // why it was listed, in our words
      })
      .optional(),
    // New7Wonders: a worldwide public vote run by a private Swiss foundation, not a UNESCO listing.
    wonder: z
      .object({
        list: z.enum(['New7Wonders of the World', 'New7Wonders of Nature']),
        year: z.number().int(),
        title: z.string().optional(), // card heading; default "One of the seven, chosen in <year>"
        partOf: z.boolean().default(false), // true when the place is part of a wonder (e.g. the Amazon), not the wonder itself
        note: z.string(), // what it is and how it was chosen, in our words
        others: z.array(z.string()).default([]), // the other winners
      })
      .optional(),
    notice: z.string().optional(), // an important caveat shown as a chip in the hero, e.g. "Closed to visitors"
    pull: z.string().optional(), // one line from our own text, set large in the story
    fact: z.string().optional(), // "Did you know"
    glance: z
      .object({
        bestTime: z.string().optional(),
        time: z.string().optional(), // how long to give it
        gettingThere: z.string().optional(),
        base: z.string().optional(), // where to stay
      })
      .default({}),
    savour: z.array(z.string()).default([]), // how to enjoy it unhurried: our advice
    sources: z.array(z.string().url()).default([]),
    history: z.array(z.string()).default([]), // ids in history.json this place connects to
    places: z.array(z.string()).default([]), // listing ids to see there (shown only when published)
    imageAlt: z.string().optional(),
    imageCredit: z.object({ author: z.string(), license: z.string(), url: z.string().url() }).optional(),
    imagePosition: z.string().optional(),
    imageCleared: z.boolean().default(false),
    photo2: z
      .object({ src: z.string(), alt: z.string(), caption: z.string().optional(), credit: z.object({ author: z.string(), license: z.string(), url: z.string().url() }) })
      .optional(),
    lat: z.number().optional(), // map pin (decimal degrees)
    lng: z.number().optional(),
    styles: z.array(z.enum(STYLE_KEYS)).default([]), // the travel styles this place suits (labels, filters, /for/<style>/)
    effort: z.enum(['gentle', 'moderate', 'demanding']).optional(), // how hard a typical visit is
    highAltitude: z.boolean().default(false), // above about 3,000 m: plan time to acclimatise
    curated: z.boolean().default(false), // false = an old placeholder entry, not yet researched
  }),
});
// Festivals, gastronomy and traditions share the destinations' curated format (see DestinationPage.astro).
const credit = z.object({ author: z.string(), license: z.string(), url: z.string().url() });
const rich = {
  ...discoverBase,
  curated: z.boolean().default(false), // false = an old placeholder entry, shown only in drafts mode
  order: z.number().default(99),
  // UNESCO Intangible Cultural Heritage (ich.unesco.org), when the practice is inscribed.
  heritage: z.object({ name: z.string(), year: z.number().int(), url: z.string().url(), why: z.string() }).optional(),
  pull: z.string().optional(),
  fact: z.string().optional(),
  glance: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  savour: z.array(z.string()).default([]),
  sources: z.array(z.string().url()).default([]),
  history: z.array(z.string()).default([]),
  places: z.array(z.string()).default([]),
  styles: z.array(z.enum(STYLE_KEYS)).default([]),
  destinations: z.array(z.string()).default([]), // related destination ids
  imageAlt: z.string().optional(),
  imageCredit: credit.optional(),
  imagePosition: z.string().optional(),
  imageCleared: z.boolean().default(false),
  photo2: z.object({ src: z.string(), alt: z.string(), caption: z.string().optional(), credit }).optional(),
};
const festivals = defineCollection({
  loader: file('src/data/festivals.json'),
  schema: z.object({ ...rich, when: z.string(), month: z.number().int().min(1).max(12).default(1), monthTo: z.number().int().min(1).max(12).optional() }),
});
const food = defineCollection({
  loader: file('src/data/food.json'),
  schema: z.object({ ...rich, tag: z.string() }), // tag = its group: From the coast, From the Andes, From the Amazon, To drink
});
const history = defineCollection({
  loader: file('src/data/history.json'),
  schema: z.object({
    ...discoverBase,
    year: z.string(),
    era: z.string(),
    order: z.number(),
    fact: z.string().optional(), // the 'did you know' that rewards curiosity
    home: z.boolean().default(false), // shown on the home page timeline
    sources: z.array(z.string().url()).optional(),
    line: z.string().optional(), // one-line summary for the home page timeline
    visit: z.string().optional(), // "See it today": where a traveller can see this now
    imageAlt: z.string().optional(),
    imageCaption: z.string().optional(), // what the photo shows, when it is not the site itself (e.g. a re-enactment)
    imageCredit: z.string().optional(), // photographer and licence, shown under the photo
    imageCleared: z.boolean().default(false), // true once source and permission are confirmed; until then drafts mode only
  }),
});
const traditions = defineCollection({
  loader: file('src/data/traditions.json'),
  schema: z.object({ ...rich, tag: z.string().default(''), icon: z.string().optional() }), // tag = Weaving & craft, Music & dance, Belief & community
});

// ── Chapters II & III · Directory listings (Lima, Cusco, Arequipa only) ──
const listings = defineCollection({
  loader: glob({ base: './src/content/listings', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    city: z.enum(CITIES),
    category: z.enum(CATEGORIES),
    neighborhood: z.string(),
    address: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    summary: z.string(),
    priceTier: z.number().int().min(1).max(4).optional(),
    english: z.enum(['none', 'some', 'fluent']).default('some'),
    hours: z.string().optional(),
    website: z.string().url().optional(),
    whatsapp: z.string().optional(),
    instagram: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageCredit: z.string().optional(), // e.g. "Photo: courtesy of Maido"; shown under the photo
    imageCleared: z.boolean().default(false), // true only once the photo's source and permission are confirmed
    tags: z.array(z.string()).default([]),
    styles: z.array(z.enum(STYLE_KEYS)).default([]), // traveller types this place suits
    verifiedAt: z.coerce.date().optional(), // omit until a human has verified the listing
    tier: z.enum(['free', 'featured']).default('free'),
    featuredUntil: z.coerce.date().optional(),
    // ── Rich restaurant fields (all optional; leave a field out until it is verified) ──
    group: z.enum(['top10', 'icons', 'dont-miss', 'rookie']).optional(), // editorial section on the category page; paid tiers never change it
    topPick: z.number().int().min(1).max(10).optional(), // position within the top10 group
    chef: z.string().optional(), // chef and/or founder
    cuisine: z.string().optional(),
    opened: z.string().optional(), // year, or a short note when sources disagree
    phone: z.string().optional(),
    priceNote: z.string().optional(), // what the $ chip means, e.g. a tasting-menu price and its date
    reservations: z.string().optional(),
    dressCode: z.string().optional(),
    wifi: z.enum(['yes', 'no']).optional(), // omit when unknown: nothing is shown
    petFriendly: z.enum(['yes', 'no']).optional(), // omit when unknown: nothing is shown
    badge: z.string().optional(), // the one short award line on the card, e.g. "World's 50 Best 2026 · No. 7"
    awards: z.array(z.object({ list: z.string(), result: z.string(), year: z.number().int(), note: z.string().optional() })).default([]),
    tips: z.array(z.string()).default([]), // "good to know" lines for visitors
    guests: z.array(z.object({ name: z.string(), note: z.string(), source: z.string().url().optional() })).default([]), // only sourced, documented visits
    draft: z.boolean().default(false), // draft/sample entries are excluded unless SHOW_DRAFTS=1
  }),
});

// ── Chapter IV · Guides (blog) ──
const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    image: z.string().optional(),
    city: z.enum(CITIES).optional(),
    sponsored: z.boolean().default(false),
    sponsorName: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { destinations, festivals, food, history, traditions, listings, posts, plans };
