#!/usr/bin/env node
// Scaffold a draft listing: node scripts/new-listing.mjs <city> <category> "<Name>" "<Neighborhood>"
import { writeFileSync, existsSync } from 'node:fs';

const [city, category, name, neighborhood = ''] = process.argv.slice(2);
const cities = ['lima', 'cusco', 'arequipa'];
const cats = ['restaurants', 'cafes', 'bars', 'dry-cleaners', 'pharmacies', 'coworking', 'sights'];
if (!cities.includes(city) || !cats.includes(category) || !name) {
  console.error(`Usage: new-listing.mjs <${cities.join('|')}> <${cats.join('|')}> "<Name>" "<Neighborhood>"`);
  process.exit(1);
}
const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const file = `src/content/listings/${slug}-${city}.md`;
if (existsSync(file)) { console.error(`Exists: ${file}`); process.exit(1); }
const today = new Date().toISOString().slice(0, 10);
writeFileSync(file, `---
name: "${name}"
city: ${city}
category: ${category}
neighborhood: "${neighborhood}"
address: ""
summary: "One sentence, in our voice."
priceTier: 2
english: some        # none | some | fluent
hours: ""
tags: []
verifiedAt: ${today}
tier: free           # free | featured
draft: true          # set to false once verified
---
Why this place is worth a visit, what to order, and what an English speaker should know.
`);
console.log(`Created ${file}`);
