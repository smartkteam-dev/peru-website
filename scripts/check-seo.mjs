#!/usr/bin/env node
// Reports listings whose verifiedAt is older than 12 months, and drafts left unpublished.
import { readdirSync, readFileSync } from 'node:fs';
const dir = 'src/content/listings/';
const cutoff = Date.now() - 365 * 24 * 3600 * 1000;
let stale = 0, drafts = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const fm = readFileSync(dir + f, 'utf8').split('---')[1] ?? '';
  const v = /verifiedAt:\s*(\S+)/.exec(fm)?.[1];
  if (/draft:\s*true/.test(fm)) drafts++;
  if (v && new Date(v).getTime() < cutoff) { stale++; console.log(`STALE  ${f} (verified ${v})`); }
}
console.log(`${stale} stale, ${drafts} draft listing(s).`);
