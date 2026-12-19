// One machine-readable index of everything the site publishes, for AI assistants and agents.
// Feeds /llms.txt, /llms-full.txt and /ai/content.json (and, later, the "Plan with AI" function).
// It reuses the site's own draft and visibility rules, so nothing hidden on the site leaks here.
import { getCollection } from 'astro:content';
import {
  CATEGORY_META,
  CITY_META,
  DISCOVER_TYPES,
  STYLES,
  englishLabel,
  getListings,
  getPlans,
  getDestinations,
  getRich,
  getPosts,
  isVisibleCategory,
  priceLabel,
  type City,
  type DiscoverType,
} from './site';

export type AiDoc = {
  kind: 'listing' | 'plan' | 'discover' | 'guide';
  id: string;
  title: string;
  path: string; // site-relative URL, e.g. /listing/maido/
  summary: string;
  city?: City;
  category?: string;
  style?: string;
  section?: string; // human label: "Lima · Restaurants", "History", ...
  facts: Record<string, string>; // short labelled details
  text: string; // the long body as plain text
};

/** Markdown / HTML body to readable plain text: tags, images and link syntax removed. */
export function toPlainText(src = ''): string {
  return src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> their text
    .replace(/<\/(p|div|section|h\d|li|figure|aside)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&middot;/g, '·')
    .replace(/^(#{1,4}) /gm, '#$1 ') // demote body headings below each page's own "## Title"
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const clean = (o: Record<string, string | undefined | false>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'string' && v.trim() !== '')) as Record<string, string>;

/** Extra labelled facts for curated destinations: UNESCO listing, the at-a-glance card and our advice. */
function destFacts(d: Record<string, any>): Record<string, string | undefined> {
  const u = d.unesco;
  const glanceList = Array.isArray(d.glance) ? Object.fromEntries(d.glance.map((g: { label: string; value: string }) => [g.label, g.value])) : {};
  return {
    ...glanceList,
    'UNESCO Intangible Cultural Heritage': d.heritage ? `${d.heritage.name}, inscribed ${d.heritage.year}. ${d.heritage.why}` : undefined,
    'UNESCO World Heritage': u ? `${u.name}, inscribed ${u.year}${u.extended ? ` (extended ${u.extended})` : ''}, ${u.type.toLowerCase()} site${u.inDanger ? '; on the List of World Heritage in Danger' : ''}. ${u.why}` : undefined,
    'New7Wonders': d.wonder ? `${d.wonder.partOf ? 'Part of the Amazon, one of the' : 'One of the'} ${d.wonder.list} (${d.wonder.year}). ${d.wonder.note}` : undefined,
    Notice: d.notice,
    'When to go': Array.isArray(d.glance) ? undefined : d.glance?.bestTime,
    'How long': Array.isArray(d.glance) ? undefined : d.glance?.time,
    'Getting there': Array.isArray(d.glance) ? undefined : d.glance?.gettingThere,
    'Where to stay': Array.isArray(d.glance) ? undefined : d.glance?.base,
    'How to savour it': d.savour?.length ? d.savour.join(' ') : undefined,
  };
}

export async function getAiDocs(): Promise<AiDoc[]> {
  const docs: AiDoc[] = [];

  // Discover (national) entries, history first in timeline order.
  for (const type of Object.keys(DISCOVER_TYPES) as DiscoverType[]) {
    const entries = type === 'destinations' ? await getDestinations() : type === 'history' ? await getCollection(type) : await getRich(type);
    if (type === 'history') entries.sort((a, b) => (a.data as { order: number }).order - (b.data as { order: number }).order);
    for (const e of entries) {
      const d = e.data as Record<string, unknown> & { title: string; summary: string; region: string; place?: string; body?: string };
      docs.push({
        kind: 'discover',
        id: `${type}/${e.id}`,
        title: d.title,
        path: `/discover/${type}/${e.id}/`,
        summary: d.summary,
        section: DISCOVER_TYPES[type].name,
        facts: clean({
          Region: d.region,
          Place: d.place,
          When: d.when as string | undefined,
          Year: d.year as string | undefined,
          Era: d.era as string | undefined,
          Altitude: d.altitude as string | undefined,
          'Did you know': d.fact as string | undefined,
          'See it today': d.visit as string | undefined,
          ...destFacts(d),
        }),
        text: toPlainText(d.body),
      });
    }
  }

  // Traveller-type day plans.
  for (const p of await getPlans()) {
    const d = p.data;
    docs.push({
      kind: 'plan',
      id: p.id,
      title: d.title,
      path: `/${d.city}/for/${d.style}/`,
      summary: d.summary,
      city: d.city,
      style: d.style,
      section: `${CITY_META[d.city].name} · ${STYLES[d.style].name}`,
      facts: clean({ Options: d.options.map((o) => `${o.title} (${o.time})`).join('; ') }),
      text: toPlainText(p.body),
    });
  }

  // Directory listings (only the categories shown on the site).
  for (const l of await getListings()) {
    const d = l.data;
    if (!isVisibleCategory(d.category)) continue;
    docs.push({
      kind: 'listing',
      id: l.id,
      title: d.name,
      path: `/listing/${l.id}/`,
      summary: d.summary,
      city: d.city,
      category: d.category,
      section: `${CITY_META[d.city].name} · ${CATEGORY_META[d.category].name}`,
      facts: clean({
        Neighbourhood: d.neighborhood,
        Address: d.address,
        Cuisine: d.cuisine,
        'Chef / founder': d.chef,
        Price: d.priceTier ? `${priceLabel(d.priceTier)}${d.priceNote ? ` (${d.priceNote})` : ''}` : undefined,
        English: englishLabel[d.english],
        Hours: d.hours,
        Reservations: d.reservations,
        'Dress code': d.dressCode,
        Recognition: d.badge ?? (d.awards.length ? d.awards.map((a) => `${a.list} ${a.year}: ${a.result}`).join('; ') : undefined),
        'Good for': d.styles.map((s) => STYLES[s].short).join(', '),
        'Good to know': d.tips.join(' '),
        Website: d.website,
        Instagram: d.instagram,
      }),
      text: toPlainText(l.body),
    });
  }

  // Guides.
  for (const g of await getPosts()) {
    docs.push({
      kind: 'guide',
      id: g.id,
      title: g.data.title,
      path: `/guides/${g.id}/`,
      summary: g.data.description,
      city: g.data.city,
      section: 'Guides',
      facts: clean({ Published: g.data.pubDate.toISOString().slice(0, 10), Sponsored: g.data.sponsored ? `Yes${g.data.sponsorName ? `, by ${g.data.sponsorName}` : ''}` : undefined }),
      text: toPlainText(g.body),
    });
  }

  return docs;
}

export const SITE_SUMMARY =
  'Discover Peru is a hand-curated English-language companion to Peru for travellers who would rather savour it than rush it. ' +
  'It covers Lima, Cusco and Arequipa in depth (restaurants, cafés, bars, sights and unhurried one-day plans for history lovers, couples, night owls and solo travellers), ' +
  'plus national chapters on destinations, festivals, food, traditions and a sourced history of Peru from Caral to today. ' +
  'Every place is chosen by hand; paid placements are labelled and never change editorial rankings.';
