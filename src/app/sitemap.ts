import type { MetadataRoute } from 'next';
// Panelden eklenen içerik hemen görünsün diye her istekte üretilir.
export const dynamic = 'force-dynamic';
import { listServices, listProjects, listPosts, listLegal, hasEnglish, slugFor } from '@/lib/data';
import { SITE_URL } from '@/lib/site';
import { isLegalDraft } from '@/lib/legal';
import { localePath } from '@/lib/i18n';

export default function sitemap(): MetadataRoute.Sitemap {
  // Her sayfa iki kez listelenir (Türkçe ve /en), ikisi de birbirini hreflang ile gösterir; x-default Türkçe sayfadır.
  // Ana sayfa canonical ile aynı olsun diye sondaki eğik çizgi eklenmez.
  const u = (p: string, lastModified?: string, en = true, enPath = p): MetadataRoute.Sitemap => {
    const tr = `${SITE_URL}${p === '/' ? '' : p}`;
    const languages = en ? { tr, en: `${SITE_URL}${localePath('en', enPath)}`, 'x-default': tr } : { tr, 'x-default': tr };
    return (en ? [tr, languages.en!] : [tr]).map((url) => ({ url, ...(lastModified && { lastModified }), alternates: { languages } }));
  };
  return [
    ...['/', '/hizmetler', '/projeler', '/referanslar', '/hakkimizda', '/paketler', '/blog', '/iletisim', '/teklif-al'].flatMap((p) => u(p)),
    // Hizmet ve proje kayıtlarında güncellenme tarihi tutulmadığı için lastmod yalnızca yazılarda ve yasal metinlerde var.
    ...listServices().flatMap((s) => u(`/hizmetler/${s.slug}`, undefined, true, `/hizmetler/${slugFor(s, 'en')}`)),
    ...listProjects().flatMap((p) => u(`/projeler/${p.slug}`, undefined, true, `/projeler/${slugFor(p, 'en')}`)),
    ...listPosts().flatMap((p) => u(`/blog/${p.slug}`, p.updatedAt, hasEnglish(p), `/blog/${slugFor(p, 'en')}`)),
    ...listLegal().filter((l) => !isLegalDraft(l.body)).flatMap((l) => u(`/yasal/${l.slug}`, l.updatedAt)),
  ];
}
