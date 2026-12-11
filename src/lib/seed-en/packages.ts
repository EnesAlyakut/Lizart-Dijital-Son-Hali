import type { Package } from '../types';

// İngilizce başlangıç içeriği. Anahtar: kayıt slug'ı. Yalnızca çevrilecek alanlar yazılır.
export const PACKAGES_EN: Record<string, NonNullable<Package['en']>> = {
  baslangic: {
    name: 'Starter',
    summary: 'For businesses setting up a professional online presence for the first time.',
    features: ['Corporate website of up to 5 pages', 'Mobile-friendly design', 'Basic SEO setup', 'Google Business Profile setup', 'Admin panel and a short training session'],
    delivery: 'Delivery time is set in the quote.',
    revisions: 'Revision allowance is set in the quote.',
  },
  buyume: {
    name: 'Growth',
    summary: 'For brands that want to reach more customers and grow their sales.',
    features: ['Website or campaign landing page', 'Monthly SEO work', 'Meta and Instagram ad management', 'Monthly social media video editing', 'Monthly performance report'],
    delivery: 'Monthly service; scope is set in the quote.',
    revisions: 'Revision allowance is set in the quote.',
  },
  'ozel-proje': {
    name: 'Custom Project',
    summary: 'For e-commerce, mobile apps, video production or full-scale agency work.',
    features: ['Scope defined around your needs', 'Web software or mobile app', 'Video production', 'Print and digital design set', 'Single point of contact and a project plan'],
    delivery: 'Timeline is set together with the scope.',
    revisions: 'Revision allowance is set in the quote.',
  },
};
