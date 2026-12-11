import type { Lang } from './i18n';
import { TEXT_DEFAULTS_EN } from './seed-en/texts';
// Site genelindeki düzenlenebilir kısa yazılar (menü, buton, bölüm metinleri).
// Panelde "Site düzenleyici" bu listeyi okur; boş bırakılan alan varsayılan metne döner.
export const TEXT_GROUPS = [
  { id: 'menu', title: 'Menü ve üst bar', items: [
    ['nav.hizmetler', 'Menü: Hizmetler', 'Hizmetler'],
    ['nav.projeler', 'Menü: Projeler', 'Projeler'],
    ['nav.referanslar', 'Menü: Referanslar', 'Referanslar'],
    ['nav.hakkimizda', 'Menü: Hakkımızda', 'Hakkımızda'],
    ['nav.blog', 'Menü: Blog', 'Blog'],
    ['nav.iletisim', 'Menü: İletişim', 'İletişim'],
    ['nav.paketler', 'Mobil menü: Paketler', 'Paketler'],
    ['header.cta', 'Üst bar düğmesi', 'Teklif alın'],
    ['header.ctaMobile', 'Mobil menü düğmesi', 'Projeniz için teklif alın'],
  ] },
  { id: 'hero', title: 'Ana sayfa · İlk ekran', items: [
    ['hero.eyebrow', 'Başlık üstü küçük yazı', 'Tasarım, teknoloji ve içerik'],
    ['hero.primary', 'Birinci düğme', 'Projenizi anlatın'],
    ['hero.secondary', 'İkinci düğme', 'Hizmetleri inceleyin'],
  ] },
  { id: 'manifesto', title: 'Ana sayfa · Neden Lizart?', items: [
    ['manifesto.eyebrow', 'Bölüm etiketi', 'Neden Lizart?'],
    ['manifesto.intro', 'Cümlenin başı', 'Her markanın dili farklı. Tasarımı, yazılımı ve içeriği'],
    ['manifesto.highlight', 'Yeşil vurgulu kısım', 'aynı hedef etrafında'],
    ['manifesto.outro', 'Cümlenin sonu', 'buluşturuyoruz.'],
    ['manifesto.link', 'Bağlantı yazısı', 'Yaklaşımımızı tanıyın'],
  ] },
  { id: 'services', title: 'Ana sayfa · Hizmetler ve projeler', items: [
    ['services.link', 'Hizmetler bağlantısı', 'Tüm hizmetler'],
    ['projects.lead', 'Projeler açıklaması', 'Farklı ihtiyaçlara nasıl yaklaştığımızı keşfedin. Konsept çalışmalar ayrıca etiketlenmiştir.'],
    ['projects.link', 'Projeler bağlantısı', 'Tüm çalışmaları inceleyin'],
  ] },
  { id: 'process', title: 'Ana sayfa · Süreç', items: [
    ['process.lead', 'Süreç açıklaması', 'Her projede aynı dört adımı izliyoruz. Neyin ne zaman teslim edileceğini işe başlamadan önce birlikte netleştiriyoruz.'],
    ['process.1.title', '1. adım başlığı', 'Tanışma ve ihtiyaç analizi'],
    ['process.1.text', '1. adım metni', 'Hedeflerinizi, mevcut durumunuzu ve beklentilerinizi dinliyoruz.'],
    ['process.2.title', '2. adım başlığı', 'Strateji ve planlama'],
    ['process.2.text', '2. adım metni', 'Kapsamı, takvimi ve ölçülecek hedefleri yazılı olarak belirliyoruz.'],
    ['process.3.title', '3. adım başlığı', 'Tasarım ve üretim'],
    ['process.3.text', '3. adım metni', 'Her aşamada onayınızı alarak tasarlıyor, geliştiriyor ve üretiyoruz.'],
    ['process.4.title', '4. adım başlığı', 'Yayın, ölçüm ve geliştirme'],
    ['process.4.text', '4. adım metni', 'Yayına alıyor, sonuçları ölçüyor ve birlikte geliştiriyoruz.'],
  ] },
  { id: 'packages', title: 'Ana sayfa · Paketler, blog ve SSS', items: [
    ['packages.lead', 'Paketler açıklaması', 'İlk web sitenizden kapsamlı bir dijital projeye kadar, ihtiyacınıza uygun hizmet kapsamını birlikte belirleyelim.'],
    ['packages.button', 'Paketler düğmesi', 'Paketleri karşılaştırın'],
    ['blog.link', 'Blog bağlantısı', 'Tüm yazılar'],
    ['faq.eyebrow', 'SSS etiketi', 'Aklınızdaki sorular'],
    ['faq.lead', 'SSS açıklaması', 'İlk adımdan teslim sonrasına, çalışma biçimimiz hakkında merak edilenler.'],
    ['faq.button', 'SSS düğmesi', 'Sorunuzu bize iletin'],
  ] },
  { id: 'footer', title: 'Alt bilgi', items: [
    ['footer.about', 'Kısa tanıtım', 'Web sitenizden reklamlarınıza, markanız için birbiriyle uyumlu dijital deneyimler tasarlıyoruz.'],
    ['footer.cta', 'Alt bilgi bağlantısı', 'Projenizi birlikte planlayalım'],
    ['footer.copyright', 'Telif yazısı', 'Lizart Dijital. Tüm hakları saklıdır.'],
  ] },
] as const;

export type TextKey = (typeof TEXT_GROUPS)[number]['items'][number][0];
export const TEXT_DEFAULTS = Object.fromEntries(TEXT_GROUPS.flatMap((g) => g.items.map(([k, , d]) => [k, d]))) as Record<TextKey, string>;

/** Kayıtlı yazıyı, boşsa dile göre varsayılanı döndürür. İngilizce için önce localizeSettings ile seçilmiş texts verilmelidir. */
export const textOf = (stored: Record<string, string> | undefined, key: TextKey, lang: Lang = 'tr') =>
  stored?.[key]?.trim() || (lang === 'en' ? TEXT_DEFAULTS_EN[key] : undefined) || TEXT_DEFAULTS[key];

// Ana sayfadaki bölümler (ilk ekran her zaman en üsttedir).
export const HOME_SECTIONS = [
  { id: 'manifesto', label: 'Neden Lizart?' },
  { id: 'services', label: 'Hizmetler' },
  { id: 'projects', label: 'Seçili çalışmalar' },
  { id: 'process', label: 'Süreç' },
  { id: 'packages', label: 'Paketler bandı' },
  { id: 'blog', label: 'Blog yazıları' },
  { id: 'faq', label: 'Sık sorulan sorular' },
  { id: 'closing', label: 'Kapanış çağrısı' },
] as const;
export type HomeSectionId = (typeof HOME_SECTIONS)[number]['id'];
export type HomeSection = { id: HomeSectionId; visible: boolean };

/** Kayıtlı sırayı doğrular; eksik bölümleri sona ekler. */
export function sectionOrder(stored: HomeSection[] | undefined): HomeSection[] {
  const known = new Set<string>(HOME_SECTIONS.map((s) => s.id));
  const list = (stored ?? []).filter((s) => known.has(s.id));
  const seen = new Set(list.map((s) => s.id));
  return [...list, ...HOME_SECTIONS.filter((s) => !seen.has(s.id)).map((s) => ({ id: s.id, visible: true }))];
}
