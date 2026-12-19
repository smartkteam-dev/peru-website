// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL in the deploy environment once the domain is final.
const site = process.env.SITE_URL || 'https://discoverperu.example';

export default defineConfig({
  site,
  integrations: [sitemap()],
  // Spanish-ready: English is served at the root; /es/... is reserved for later.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
