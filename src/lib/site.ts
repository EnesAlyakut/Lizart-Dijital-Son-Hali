import type { Metadata } from 'next';
import type { SiteSettings } from './types';
import { getSettings } from './data';
import { OG_LOCALE, localePath, localizeSettings, type Lang } from './i18n';

// Sitenin yayındaki adresi (canonical, sitemap ve paylaşım etiketleri).
export const SITE_URL = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
// Yayında SITE_URL yoksa tüm canonical/hreflang adresleri localhost olur; uygulamayı durdurmadan bir kez uyarılır.
if (process.env.NODE_ENV === 'production' && !process.env.SITE_URL) console.error('[site] SITE_URL ortam değişkeni tanımlı değil: canonical, sitemap ve paylaşım adresleri http://localhost:3000 olarak üretiliyor.');
export const absUrl = (path: string) => (/^https?:/.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`);

export const BRAND = 'Lizart Dijital';
// Panelde kaydedilen SEO başlığının sonundaki marka atılır; başlık şablonu markayı bir kez ekler. Yalnızca marka kalırsa boş döner.
export const stripBrand = (title?: string) => title?.replace(/(^|\s*[|\-–])\s*Lizart Dijital\s*$/i, '').trim() || undefined;

type OG = NonNullable<Metadata['openGraph']>;
// Sayfanın Open Graph etiketleri. Next.js openGraph nesnelerini birleştirmez, bu yüzden her sayfa ortak alanları buradan alır.
// Görsel verilmezse panelden girilen genel paylaşım görseli kullanılır; twitter görseli Next.js tarafından buradan doldurulur.
export function ogFor(lang: Lang, path: string, extra: OG = {}): OG {
  const fallback = localizeSettings(getSettings(), lang).seo.ogImage;
  return {
    type: 'website',
    siteName: BRAND,
    locale: OG_LOCALE[lang],
    alternateLocale: [OG_LOCALE[lang === 'tr' ? 'en' : 'tr']],
    url: absUrl(localePath(lang, path)),
    ...(fallback && { images: [fallback] }),
    ...extra,
  } as OG;
}

// Kurum bilgisi (JSON-LD). Yayıncı/sağlayıcı olarak gömülen kısa hali ve iletişim bilgileriyle tam hali.
export const LOGO_URL = absUrl('/img/marka/logo.png');
export const orgRef = () => ({ '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: BRAND, url: SITE_URL, logo: { '@type': 'ImageObject', url: LOGO_URL } });

export function orgLd(s: SiteSettings) {
  const c = s.contact;
  // "Sokak, 41400 İlçe / İl" biçimindeki adres ayrıştırılır; uymazsa olduğu gibi yazılır.
  const a = c.address.match(/^(.+),\s*(\d{5})\s+([^/]+?)\s*\/\s*(.+)$/);
  const address = c.address && { '@type': 'PostalAddress', ...(a ? { streetAddress: a[1], postalCode: a[2], addressLocality: a[3], addressRegion: a[4], addressCountry: 'TR' } : { streetAddress: c.address }) };
  return {
    ...orgRef(),
    '@type': address ? ['Organization', 'LocalBusiness'] : 'Organization',
    image: LOGO_URL,
    ...(c.email && { email: c.email }),
    ...(c.phone && { telephone: c.phone.replace(/^0\s*/, '+90 ') }),
    ...(address && { address }),
    sameAs: Object.values(s.socials).filter(Boolean),
  };
}
