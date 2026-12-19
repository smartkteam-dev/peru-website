import { getCollection, type CollectionEntry } from 'astro:content';

export const SHOW_DRAFTS = import.meta.env.SHOW_DRAFTS === '1' || process.env.SHOW_DRAFTS === '1';

export const CITY_META = {
  lima: {
    name: 'Lima',
    neighborhoods: ['Centro Histórico', 'Miraflores', 'Barranco', 'San Isidro'],
    tagline: 'The coastal capital and gastronomic heart of Peru.',
    slogan: { es: 'La Ciudad de los Reyes', en: 'The City of Kings' },
    sloganNote: 'Francisco Pizarro founded the city as the Ciudad de los Reyes. The usual explanation is the Epiphany, the feast of the Three Kings, with the Spanish monarchs as a second.',
    image: '/images/cities/lima.jpg',
    imageAlt: 'A golden sunset over the Pacific from the Miraflores cliffs, with the pier and the Costa Verde road below',
    imagePosition: 'center 40%',
    credit: { author: 'McKay Savage', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Peru_-_Lima_006_-_sunset_light_over_the_ocean_in_Miraflores_(6853028078).jpg' },
    facts: [
      { value: '10.4 million', label: 'People across 43 districts' },
      { value: '18 Jan 1535', label: 'Founded by Pizarro' },
      { value: 'Dec to Apr', label: 'Sunniest months' },
    ],
  },
  cusco: {
    name: 'Cusco',
    neighborhoods: [] as string[],
    tagline: 'The Inca capital, gateway to Machu Picchu.',
    slogan: { es: 'El Ombligo del Mundo', en: 'The Navel of the World' },
    sloganNote: 'The Incas called their capital the navel of the world.',
    image: '/images/cities/cusco.jpg',
    imageAlt: 'Warm late-afternoon light on the terracotta rooftops of Cusco, seen from Sacsayhuamán',
    imagePosition: 'center 55%',
    credit: { author: 'Draceane', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Cuzco_desde_Sacsayhuaman,_2023_(03).jpg' },
    facts: [
      { value: 'About 3,400 m', label: 'Altitude: allow 2 to 3 days to acclimatise' },
      { value: '1983', label: 'UNESCO World Heritage listing' },
      { value: 'May to Sep', label: 'Usual dry season' },
    ],
  },
  arequipa: {
    name: 'Arequipa',
    neighborhoods: [] as string[],
    tagline: 'The white city beneath three volcanoes.',
    slogan: { es: 'La Ciudad Blanca', en: 'The White City' },
    sloganNote: 'Named for the pale volcanic sillar stone of its historic centre.',
    image: '/images/cities/arequipa.jpg',
    imageAlt: 'The white sillar cathedral of Arequipa with the snow-capped Misti volcano rising behind it',
    imagePosition: 'center 12%',
    credit: { author: 'FotosATP-Pe', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Catedral_de_Arequipa_-_Arequipa_-_(ARE_%E2%80%93_031)_-_03082009.jpg' },
    facts: [
      { value: 'About 2,300 m', label: 'Altitude' },
      { value: '15 Aug 1540', label: 'Founded by the Spanish' },
      { value: 'Apr to Nov', label: 'Usual dry season' },
    ],
  },
} as const;
export type City = keyof typeof CITY_META;

// ── Lima photos supplied by the site owner (photos-inbox/Lima) ──
// The original photographers and licences are NOT yet confirmed (the files came from Pinterest/Instagram).
// Until that is settled they only show in drafts mode. Set PHOTOS_CLEARED to true once every photo
// has a confirmed licence or permission, and fill in `credit` below. The photos inside the plan
// pages live in the plans' markdown, and those plans are drafts anyway.
export const PHOTOS_CLEARED = false;
export const PHOTOS_VISIBLE = SHOW_DRAFTS || PHOTOS_CLEARED;

/** The site owner's own photos for each city (photos-inbox/<City>): a hero for the city page and a tall
 *  card photo for the home and traveller-type pages. Like LIMA_PHOTOS they show only while PHOTOS_VISIBLE,
 *  because the photographers and licences are not yet confirmed; otherwise the credited Wikimedia
 *  image in CITY_META is used. */
type OwnerHero = { image: string; imageAlt: string; imagePosition: string };
const OWNER_PHOTOS: Record<City, { hero: OwnerHero; card: string }> = {
  lima: {
    // The Plaza Mayor at dusk, where Pizarro founded the "City of Kings".
    hero: { image: '/images/lima/cathedral-dusk-wide.jpg', imageAlt: "The Archbishop's Palace and the towers of Lima Cathedral glowing at dusk on the Plaza Mayor", imagePosition: 'center 45%' },
    card: '/images/lima/miraflores-sunset-aerial.jpg',
  },
  cusco: {
    hero: { image: '/images/cusco/plaza-aerial-golden.jpg', imageAlt: "Cusco's Plaza de Armas and its baroque churches seen from above in golden evening light, surrounded by terracotta rooftops", imagePosition: 'center 55%' },
    card: '/images/cusco/cathedral-rain-reflection.jpg',
  },
  arequipa: {
    hero: { image: '/images/arequipa/plaza-dusk-wide.jpg', imageAlt: "Arequipa's Plaza de Armas at dusk, with the lit towers of the white cathedral and palm trees below", imagePosition: 'center 55%' },
    card: '/images/arequipa/cathedral-misti-tall.jpg',
  },
};

/** Hero image, alt text, crop and credit for a city page: the owner's photo once it may be shown. */
export const cityHero = (c: City) => {
  const m = CITY_META[c];
  if (PHOTOS_VISIBLE) return { ...OWNER_PHOTOS[c].hero, credit: undefined as { author: string; license: string; url: string } | undefined, deep: true, ownerPhoto: true };
  return { image: m.image, imageAlt: m.imageAlt, imagePosition: m.imagePosition, credit: m.credit as { author: string; license: string; url: string } | undefined, deep: false, ownerPhoto: false };
};

/** Image for the tall city cards on the home and traveller-type pages. */
export const cityCardImage = (c: City): string => (PHOTOS_VISIBLE ? OWNER_PHOTOS[c].card : CITY_META[c].image);

// Chapter numbering used across nav and section headings.
export const CHAPTERS = {
  discover: { numeral: 'I', name: 'Discover', href: '/discover/' },
  eat: { numeral: 'II', name: 'Eat & Drink', href: '/eat-drink/' },
  history: { numeral: 'III', name: 'History', href: '/discover/history/' },
  guides: { numeral: 'IV', name: 'Guides', href: '/guides/' },
  // Hidden (2026-11-14) until it has real listings: no menu, home, footer or city-page links,
  // but its pages and categories still build so it can return without rework.
  life: { numeral: '', name: 'Daily Life', href: '/daily-life/' },
} as const;

/** Categories shown on city pages. Daily Life's are hidden for now (see CHAPTERS.life). */
export const isVisibleCategory = (c: Category): boolean => CATEGORY_META[c].chapter !== 'life';

export const CHAPTER_PAGES = {
  'eat-drink': { key: 'eat', title: 'Eat & Drink', lede: 'Restaurants, cafés and bars worth an evening, chosen by hand rather than by algorithm, with how much English to expect.' },
  'daily-life': { key: 'life', title: 'Daily Life', lede: 'The quiet logistics of a longer stay: dry cleaners, pharmacies and coworking, so your days stay unhurried.' },
} as const;

export const CATEGORY_META = {
  restaurants: { name: 'Restaurants', chapter: 'eat' },
  cafes: { name: 'Cafés', chapter: 'eat' },
  bars: { name: 'Bars', chapter: 'eat' },
  'dry-cleaners': { name: 'Dry Cleaners & Laundry', chapter: 'life' },
  pharmacies: { name: 'Pharmacies', chapter: 'life' },
  coworking: { name: 'Coworking', chapter: 'life' },
  sights: { name: 'Sights', chapter: 'discover' },
} as const;
export type Category = keyof typeof CATEGORY_META;

// Editorial sections on a category page. These are set by hand in each listing's `group`; a paid
// `tier: featured` never moves a listing into or up within a group.
export const GROUPS_AS_OF = 'November 2026';
export const GROUP_KEYS = ['top10', 'icons', 'dont-miss', 'rookie'] as const;
export type ListingGroup = (typeof GROUP_KEYS)[number];

/** Wording for one editorial section. `{city}` is replaced with the city's name.
 *  `ribbon` is the gold label on the card photo; `rankSub` follows "№ N" for top-10 entries. */
export type GroupMeta = { title: string; fallbackTitle?: string; short: string; blurb: string; ribbon?: string; rankSub?: string };

// The default wording, written for restaurants.
export const LISTING_GROUPS: Record<ListingGroup, GroupMeta> = {
  top10: {
    // The numeral is only honest at exactly ten; with fewer, the page falls back to `fallbackTitle`.
    title: 'The absolute top 10',
    fallbackTitle: 'The absolute best',
    short: 'The best',
    blurb: 'Ranked by our editors from the World’s 50 Best and Latin America’s 50 Best lists, the chef’s track record, and how well each place suits a visitor.',
    rankSub: 'in our {city} top 10',
  },
  icons: {
    title: 'The {city} icons',
    short: 'The icons',
    blurb: 'The names every Limeño knows: institutions and long-time favourites, chosen for fame and heritage rather than awards.',
    ribbon: '{city} icon',
  },
  'dont-miss': {
    title: 'Only in {city}',
    short: 'Only in {city}',
    blurb: 'Chosen for the experience, not the awards: the setting, the view and the hour of the day.',
    ribbon: 'Only in {city}',
  },
  rookie: {
    title: 'The rookie to watch',
    short: 'The rookie',
    blurb: `The newest name worth a booking, as of ${GROUPS_AS_OF}. It changes as new places open.`,
    ribbon: 'New',
  },
};

// Per-category wording; any group not listed here falls back to LISTING_GROUPS.
export const GROUP_COPY: Partial<Record<Category, Partial<Record<ListingGroup, GroupMeta>>>> = {
  cafes: {
    top10: {
      title: 'The top 10 cafés',
      fallbackTitle: 'The cafés we would cross town for',
      short: 'Top 10',
      blurb: 'Ranked by our editors from The World’s 100 Best Coffee Shops and South America’s 100 Best, the roaster behind the cup, and the room you drink it in.',
      rankSub: 'in our {city} café top 10',
    },
    'dont-miss': {
      title: 'Worth the detour',
      short: 'The detour',
      blurb: 'Chosen for the setting and the ritual rather than the rankings: a stained-glass tea room, a roaster’s counter, a café that doubles as a gallery.',
      ribbon: 'Worth the detour',
    },
  },
};

/** Wording for a group on a given category and city page. */
export function groupMeta(category: Category, key: ListingGroup, city?: City): GroupMeta {
  const m = GROUP_COPY[category]?.[key] ?? LISTING_GROUPS[key];
  const name = city ? CITY_META[city].name : '';
  const fill = (v?: string) => (v === undefined ? v : v.replaceAll('{city}', name).replace(/\s{2,}/g, ' ').trim());
  return { title: fill(m.title)!, fallbackTitle: fill(m.fallbackTitle), short: fill(m.short)!, blurb: fill(m.blurb)!, ribbon: fill(m.ribbon), rankSub: fill(m.rankSub) };
}

export type Listing = CollectionEntry<'listings'>;

export async function getListings(): Promise<Listing[]> {
  const all = await getCollection('listings', (e) => SHOW_DRAFTS || !e.data.draft);
  const now = Date.now();
  // Featured first (only while active), then the site's Top 10 in order, then alphabetical.
  const isFeatured = (l: Listing) =>
    l.data.tier === 'featured' && (!l.data.featuredUntil || l.data.featuredUntil.getTime() > now);
  return all.sort(
    (a, b) =>
      Number(isFeatured(b)) - Number(isFeatured(a)) ||
      (a.data.topPick ?? 99) - (b.data.topPick ?? 99) ||
      a.data.name.localeCompare(b.data.name),
  );
}

/** A listing's photo, or undefined. Photos stay hidden outside drafts mode until `imageCleared: true`,
 *  because their source and permission are confirmed one by one (see photos-inbox/README.txt). */
export function photoOf(l: Listing): string | undefined {
  return l.data.image && (SHOW_DRAFTS || l.data.imageCleared) ? l.data.image : undefined;
}

/** A Discover entry's photo, or undefined. History entries carry `imageCleared`: like listings, their
 *  photos show only in drafts mode until the source and permission are confirmed. Other types have no
 *  such flag and always show their photo. */
export function discoverPhoto(d: { image?: string; imageCleared?: boolean }): string | undefined {
  if (!d.image) return undefined;
  return d.imageCleared === false && !SHOW_DRAFTS ? undefined : d.image;
}

export function isFeatured(l: Listing): boolean {
  return l.data.tier === 'featured' && (!l.data.featuredUntil || l.data.featuredUntil.getTime() > Date.now());
}

export async function getPosts() {
  const all = await getCollection('posts', (e) => SHOW_DRAFTS || !e.data.draft);
  return all.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

// Chapters of the full history timeline (/discover/history/), keyed by each entry's `era`.
export const HISTORY_CHAPTERS: Record<string, { numeral: string; span: string; intro: string }> = {
  'Before the Incas': { numeral: 'I', span: 'c. 2600 BC – 1000 AD', intro: 'For four thousand years before the Incas, Andean peoples built cities, temples and states of their own, on the coast, in the desert and high in the mountains.' },
  'The Inca Empire': { numeral: 'II', span: '1438 – 1529', intro: 'In less than a century, one highland people built the largest empire the Americas had seen, held together by roads, stone and knotted cords.' },
  'The Empire Divided': { numeral: 'III', span: '1529 – 1532', intro: 'An emperor dies, two sons claim the throne, and the empire turns on itself just as strangers land on the coast.' },
  'The Fall & the Fusion': { numeral: 'IV', span: '1532 – 1821', intro: 'Conquest, resistance and three centuries of Spanish rule, in which two worlds were forced together and something new grew from both.' },
  'The Republic': { numeral: 'V', span: '1821 – 1826', intro: 'Independence is proclaimed in Lima, and the war to make it real lasts five more years.' },
  'Modern Peru': { numeral: 'VI', span: 'Today', intro: 'All of it still present: in the languages, the festivals and the food.' },
};

// ── Destinations: curated entries only in production; the old placeholder entries show in drafts mode ──
export type Destination = CollectionEntry<'destinations'>;
export async function getDestinations(): Promise<Destination[]> {
  const all = await getCollection('destinations', (e) => SHOW_DRAFTS || e.data.curated);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}
/** Festivals, gastronomy and traditions: curated entries only in production, in their editorial order. */
export const FOOD_GROUPS = ['From the coast', 'From the Andes', 'From the Amazon', 'To drink'] as const;
export const TRADITION_GROUPS = ['Weaving & craft', 'Music & dance', 'Belief & community'] as const;
export async function getRich(type: 'festivals' | 'food' | 'traditions') {
  const all = (await getCollection(type, (e: any) => SHOW_DRAFTS || e.data.curated)) as any[];
  const groupIx = (e: any) => {
    const g: readonly string[] = type === 'food' ? FOOD_GROUPS : type === 'traditions' ? TRADITION_GROUPS : [];
    const i = g.indexOf(e.data.tag ?? '');
    return i < 0 ? 99 : i;
  };
  return all.sort((a, b) => groupIx(a) - groupIx(b) || a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

/** UNESCO sites first, in order of inscription, as the "World Heritage" band shows them. */
export const unescoOrder = (a: Destination, b: Destination) =>
  (a.data.unesco?.year ?? 9999) - (b.data.unesco?.year ?? 9999) || (a.data.unesco?.ref ?? 0) - (b.data.unesco?.ref ?? 0);
/** Reading order across the chapter: World Heritage sites by year of listing, then the rest by area. */
export const DESTINATION_AREAS = ['Cusco & the Sacred Valley', 'Lima & the coast', 'The south coast: Paracas, Ica & Nazca', 'The south: Arequipa & Lake Titicaca', 'The north', 'The Cordillera Blanca', 'The central Andes', 'The Amazon', 'Across the Andes'];
export function destinationSequence(list: Destination[]): Destination[] {
  const areaIx = (d: Destination) => { const i = DESTINATION_AREAS.indexOf(d.data.area ?? ''); return i < 0 ? 99 : i; };
  const heritage = list.filter((d) => d.data.unesco).sort(unescoOrder);
  const rest = list.filter((d) => !d.data.unesco).sort((a, b) => areaIx(a) - areaIx(b) || a.data.order - b.data.order);
  return [...heritage, ...rest];
}
/** "Start here": a first trip in an order that climbs gently, so the body adapts to altitude as it goes. */
export const STARTER_ROUTE = [
  { id: 'lima-historic-centre', short: 'Lima', step: 'Arrive at sea level', note: 'Begin in Lima: its old centre, its tables, and no altitude to think about.' },
  { id: 'arequipa-historic-centre', short: 'Arequipa', step: 'A first height', note: 'Arequipa, at about 2,300 m, eases you upwards in comfort.' },
  { id: 'sacred-valley', short: 'Sacred Valley', step: 'Lower than Cusco', note: 'Stay in the Sacred Valley before Cusco: gentler air, and the Inca world all around.' },
  { id: 'machu-picchu', short: 'Machu Picchu', step: 'The citadel', note: 'Take the train from the valley, sleep below the mountain, and go up early.' },
  { id: 'cusco', short: 'Cusco', step: 'The Inca capital', note: 'Finish in Cusco, by now at home with the height.' },
] as const;
/** Query string that keeps a visitor "on the route" from page to page. */
export const ROUTE_QUERY = '?route=first-trip';
export const EFFORT_LABEL = { gentle: 'Gentle', moderate: 'Moderate', demanding: 'Demanding' } as const;
export const unescoUrl = (ref: number) => `https://whc.unesco.org/en/list/${ref}/`;
/** Peru's 13 World Heritage properties (checked November 2026; no new Peruvian inscription at the July 2026
 *  session). `dest` is the destination id that tells its story, once that page is published. */
export const UNESCO_SITES = [
  { short: 'Cusco', year: 1983, type: 'Cultural', ref: 273, dest: 'cusco' },
  { short: 'Machu Picchu', year: 1983, type: 'Mixed', ref: 274, dest: 'machu-picchu' },
  { short: 'Chavín de Huántar', year: 1985, type: 'Cultural', ref: 330, dest: 'chavin' },
  { short: 'Huascarán', year: 1985, type: 'Natural', ref: 333, dest: 'huascaran' },
  { short: 'Chan Chan', year: 1986, type: 'Cultural', ref: 366, dest: 'chan-chan' },
  { short: 'Manú', year: 1987, type: 'Natural', ref: 402, dest: 'manu' },
  { short: 'Lima', year: 1988, type: 'Cultural', ref: 500, dest: 'lima-historic-centre' },
  { short: 'Río Abiseo', year: 1990, type: 'Mixed', ref: 548, dest: 'rio-abiseo' },
  { short: 'Nazca Lines', year: 1994, type: 'Cultural', ref: 700, dest: 'nazca-lines' },
  { short: 'Arequipa', year: 2000, type: 'Cultural', ref: 1016, dest: 'arequipa-historic-centre' },
  { short: 'Caral', year: 2009, type: 'Cultural', ref: 1269, dest: 'caral' },
  { short: 'Qhapaq Ñan', year: 2014, type: 'Cultural', ref: 1459, dest: 'qhapaq-nan' },
  { short: 'Chankillo', year: 2021, type: 'Cultural', ref: 1624, dest: 'chankillo' },
] as const;
export const UNESCO_COUNT = UNESCO_SITES.length;

// ── Sources show the publication's name, not its domain ──
const PUBLISHERS: Record<string, string> = {
  'nationalgeographic.com': 'National Geographic', 'history.com': 'History.com', 'smithsonianmag.com': 'Smithsonian',
  'britannica.com': 'Britannica', 'bbc.com': 'BBC', 'bbc.co.uk': 'BBC', 'worldhistory.org': 'World History Encyclopedia',
  'historyhit.com': 'History Hit', 'discovermagazine.com': 'Discover', 'eos.org': 'Eos', 'en.wikipedia.org': 'Wikipedia',
  'whc.unesco.org': 'UNESCO World Heritage Centre', 'lonelyplanet.com': 'Lonely Planet',
};
export const sourceName = (u: string) => { const h = new URL(u).hostname.replace(/^www\./, ''); return PUBLISHERS[h] ?? h; };
/** Several links from one publisher become one name plus numbered extra links. */
export const groupSources = (urls: string[]) => {
  const out: { name: string; urls: string[] }[] = [];
  for (const u of urls) { const n = sourceName(u); const g = out.find((x) => x.name === n); if (g) g.urls.push(u); else out.push({ name: n, urls: [u] }); }
  return out;
};

export const DISCOVER_TYPES = {
  destinations: { name: 'Destinations', label: 'Where to Go' },
  festivals: { name: 'Festivals', label: 'Sacred Festivals' },
  food: { name: 'Gastronomy', label: "The World's Kitchen" },
  history: { name: 'History', label: 'Historia Milenaria' },
  traditions: { name: 'Traditions', label: 'Cultura Viva' },
} as const;
export type DiscoverType = keyof typeof DISCOVER_TYPES;
/** Discover sub-menu: History has its own chapter (III), so it is not listed again here. */
export const DISCOVER_MENU_TYPES = (Object.keys(DISCOVER_TYPES) as DiscoverType[]).filter((t) => t !== 'history');

// Traveller types: each has a curated 1-day plan per city plus matching listings.
export const STYLES = {
  history: { name: 'History & Architecture', short: 'History', tagline: 'Colonial churches, convents and palaces, seen slowly, with the stories behind the stone.' },
  romantic: { name: 'Romantic', short: 'Romantic', tagline: 'Sunset views, candlelit dinners and slow evenings for two.' },
  adventure: { name: 'Adventure', short: 'Adventure', tagline: 'Sandboarding, paragliding, surfing and high trails by day, with reputable operators; pisco bars and live music by night.' },
  solo: { name: 'Solo Traveller', short: 'Solo', tagline: 'Good company when you want it, your own pace when you don\'t, and safe streets to wander.' },
} as const;
export type Style = keyof typeof STYLES;

export async function getPlans() {
  return getCollection('plans', (e) => SHOW_DRAFTS || !e.data.draft);
}

export const priceLabel = (n?: number) => (n ? '$'.repeat(n) : '');
export const englishLabel = { none: 'Spanish only', some: 'English spoken', fluent: 'Fluent English' } as const;
