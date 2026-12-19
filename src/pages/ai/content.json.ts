// /ai/content.json: every published page as structured data, for agents and the "Plan with AI" function.
import type { APIRoute } from 'astro';
import { getAiDocs, SITE_SUMMARY } from '../../lib/ai-content';

export const GET: APIRoute = async ({ site }) => {
  const docs = (await getAiDocs()).map((d) => ({ ...d, url: new URL(d.path, site).href }));
  const body = { site: 'Discover Peru', summary: SITE_SUMMARY, generated: new Date().toISOString(), count: docs.length, docs };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
