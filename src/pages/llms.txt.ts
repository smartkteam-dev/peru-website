// /llms.txt: a short, Markdown map of the site for AI assistants (https://llmstxt.org).
import type { APIRoute } from 'astro';
import { getAiDocs, SITE_SUMMARY, type AiDoc } from '../lib/ai-content';
import { CITY_META, STYLES, type City } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const docs = await getAiDocs();
  const line = (d: AiDoc) => `- [${d.title}](${abs(d.path)}): ${d.summary}`;
  const out: string[] = [
    '# Discover Peru',
    '',
    `> ${SITE_SUMMARY}`,
    '',
    `The full text of every published page is in one file: ${abs('/llms-full.txt')}. A structured JSON version is at ${abs('/ai/content.json')}.`,
    '',
    '## Cities',
    ...(Object.keys(CITY_META) as City[]).map((c) => `- [${CITY_META[c].name}](${abs(`/${c}/`)}): ${CITY_META[c].tagline}`),
    '',
    '## Traveller types',
    ...Object.entries(STYLES).map(([k, s]) => `- [${s.name}](${abs(`/for/${k}/`)}): ${s.tagline}`),
  ];
  const groups: [string, AiDoc[]][] = [
    ['Day plans', docs.filter((d) => d.kind === 'plan')],
    ['Places', docs.filter((d) => d.kind === 'listing')],
    ['Discover Peru (national)', docs.filter((d) => d.kind === 'discover' && !d.id.startsWith('history/'))],
    ['History of Peru', docs.filter((d) => d.id.startsWith('history/'))],
    ['Guides', docs.filter((d) => d.kind === 'guide')],
  ];
  for (const [h, list] of groups) if (list.length) out.push('', `## ${h}`, ...list.map(line));
  out.push('', '## Optional', `- [About](${abs('/about/')})`, `- [Disclosure](${abs('/disclosure/')}): how paid placements work`, '');
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
