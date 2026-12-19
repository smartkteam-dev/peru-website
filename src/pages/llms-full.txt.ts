// /llms-full.txt: the full text of every published page, as Markdown, in one file.
import type { APIRoute } from 'astro';
import { getAiDocs, SITE_SUMMARY } from '../lib/ai-content';

export const GET: APIRoute = async ({ site }) => {
  const docs = await getAiDocs();
  const parts = [`# Discover Peru: full content\n\n> ${SITE_SUMMARY}\n`];
  for (const d of docs) {
    const facts = Object.entries(d.facts).map(([k, v]) => `- ${k}: ${v}`).join('\n');
    parts.push(
      [`## ${d.title}`, `URL: ${new URL(d.path, site).href}`, d.section ? `Section: ${d.section}` : '', '', d.summary, facts ? `\n${facts}` : '', d.text ? `\n${d.text}` : '']
        .filter((s, i) => s !== '' || i === 3)
        .join('\n'),
    );
  }
  return new Response(parts.join('\n\n---\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
