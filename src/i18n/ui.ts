// Spanish-ready: all shared UI strings live here. Add `es` values later and
// pages read them through t(). English is the only populated locale today.
export const ui = {
  en: {
    'nav.advertise': 'Advertise',
    'ad.label': 'Advertisement',
    'badge.featured': 'Featured',
    'badge.sponsored': 'Sponsored',
    'footer.tagline':
      'A hand-curated companion to Peru for travellers who would rather savour than rush: the finest tables, the right hour, and the culture behind them.',
  },
  es: {} as Record<string, string>,
} as const;

export type Locale = keyof typeof ui;

export function t(key: keyof (typeof ui)['en'], locale: Locale = 'en'): string {
  return (ui[locale] as Record<string, string>)[key] ?? ui.en[key];
}
