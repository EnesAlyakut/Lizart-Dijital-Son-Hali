// Çok dillilik: Türkçe varsayılan (önek yok), İngilizce /en altında.
// Bu dosya hem sunucuda hem istemcide kullanılabilir; dil okuma işlevleri ayrı dosyalarda.
export const LANGS = ['tr', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'tr';
export const isLang = (v: unknown): v is Lang => v === 'tr' || v === 'en';

// Site içi yolu dile göre öneklendirir: ('en', '/hizmetler') -> '/en/hizmetler'. Panel, görsel ve dış bağlantılara dokunmaz.
const SKIP = /^\/(en(\/|$)|yonetim|media|img|api|_next)/;
export function localePath(lang: Lang, path: string): string {
  if (lang === DEFAULT_LANG || !path.startsWith('/') || path.startsWith('//') || SKIP.test(path)) return path;
  return path === '/' ? '/en' : `/en${mapPath(path, 'en')}`;
}

// İngilizce sitede adresler de İngilizcedir: /hakkimizda -> /en/about-us. Rota dosyaları Türkçe adlarıyla kalır;
// proxy.ts İngilizce adresi içeride Türkçe rotaya yeniden yazar. Yeni sayfa eklenince buraya karşılığı yazılır.
// Hizmet, proje ve yazıların İngilizce kısa adı kayıtta (en.slug) tutulur ve panelden yazılır; buradaki eşleme yalnızca sabit sayfalar içindir.
const EN_SEG: Record<string, string> = {
  hakkimizda: 'about-us', hizmetler: 'services', iletisim: 'contact', paketler: 'packages', projeler: 'projects', referanslar: 'references',
  sepet: 'cart', odeme: 'checkout', siparis: 'order', 'teklif-al': 'get-a-quote', yasal: 'legal',
};
const EN_SUB: Record<string, Record<string, string>> = {
  yasal: { 'cerez-politikasi': 'cookie-policy', 'gizlilik-politikasi': 'privacy-policy', 'hizmet-kosullari': 'terms-of-service', 'kvkk-aydinlatma-metni': 'kvkk-privacy-notice' },
};
const flip = (m: Record<string, string>) => new Map(Object.entries(m).map(([k, v]) => [v, k]));
const TR_SEG = flip(EN_SEG);
const TR_SUB = new Map(Object.entries(EN_SUB).map(([k, m]) => [k, flip(m)]));
// Dil öneki olmayan yolun ilk iki parçasını istenen dile çevirir; hangi dilde gelirse gelsin (karışık da olsa) çalışır. Sorgu ve # korunur.
export function mapPath(path: string, to: Lang): string {
  const [, p, tail] = /^([^?#]*)(.*)$/.exec(path)!;
  const s = p.split('/');
  const a = TR_SEG.get(s[1]) ?? s[1];
  if (s[2] !== undefined && Object.hasOwn(EN_SUB, a)) {
    const b = TR_SUB.get(a)!.get(s[2]) ?? s[2];
    s[2] = to === 'en' && Object.hasOwn(EN_SUB[a], b) ? EN_SUB[a][b] : b;
  }
  s[1] = to === 'en' && Object.hasOwn(EN_SEG, a) ? EN_SEG[a] : a;
  return s.join('/') + tail;
}
if (process.env.NODE_ENV !== 'production') {
  console.assert(
    localePath('en', '/hakkimizda') === '/en/about-us' && localePath('en', '/hizmetler/seo?x=1#y') === '/en/services/seo?x=1#y' && localePath('en', '/yasal/gizlilik-politikasi') === '/en/legal/privacy-policy'
    && mapPath('/legal/gizlilik-politikasi', 'tr') === '/yasal/gizlilik-politikasi' && mapPath('/yasal/privacy-policy', 'en') === '/legal/privacy-policy' && mapPath('/services/x', 'tr') === '/hizmetler/x' && mapPath('/blog/hizmetler', 'en') === '/blog/hizmetler'
    && mapPath('/', 'en') === '/' && mapPath('/constructor', 'en') === '/constructor' && localePath('tr', '/hakkimizda') === '/hakkimizda' && localePath('en', '/') === '/en',
    'i18n mapPath');
}

// Aynı sayfanın diğer dildeki adresi (dil değiştirici ve hreflang için).
export function switchLangPath(path: string, to: Lang): string {
  const bare = path === '/en' ? '/' : path.startsWith('/en/') ? path.slice(3) : path;
  return localePath(to, mapPath(bare, 'tr'));
}

// ---------- Sabit site yazıları: kodda varsayılan, veritabanında güncel değer ----------
// Her sözlük bir kimlikle kaydedilir (lib/messages/index.ts). Veritabanındaki değerler "kimlik.yol" anahtarıyla
// sunucuda ui-texts.ts, istemcide TextOverrides tarafından buraya verilir; pick() bunları varsayılanın üzerine yazar.
export type TextOverrides = Record<string, { tr?: string; en?: string }>;
const MSG_IDS = new WeakMap<object, string>();
let source: { get: () => TextOverrides; version: () => number } | null = null;
// Önbellek sözlük nesnesine bağlı: kod değişip sözlük yeniden yüklenince eski sonuç kullanılmaz.
const resolved = new WeakMap<object, Map<Lang, { v: number; value: unknown }>>();

export const registerMsg = (id: string, m: object) => { MSG_IDS.set(m, id); };
export function setTextOverrides(get: () => TextOverrides, version: () => number) { source = { get, version }; }

function applyOverrides(base: unknown, prefix: string, lang: Lang, o: TextOverrides): unknown {
  if (typeof base === 'string') { const v = o[prefix]?.[lang]; return v !== undefined && v !== '' ? v : base; }
  if (Array.isArray(base)) return base.map((x, i) => applyOverrides(x, `${prefix}.${i}`, lang, o));
  if (base && typeof base === 'object') return Object.fromEntries(Object.entries(base).map(([k, x]) => [k, applyOverrides(x, `${prefix}.${k}`, lang, o)]));
  return base; // işlevler (değişkenli cümleler) kodda kalır
}

// İki dilli sözlükten geçerli dilin metinlerini seçer; kayıtlı sözlükse veritabanındaki güncel yazılar uygulanır.
export function pick<T>(lang: Lang, m: { tr: T; en: T }): T {
  const id = MSG_IDS.get(m);
  if (!id || !source) return m[lang];
  const v = source.version();
  let byLang = resolved.get(m);
  const hit = byLang?.get(lang);
  if (hit && hit.v === v) return hit.value as T;
  const value = applyOverrides(m[lang], id, lang, source.get()) as T;
  if (!byLang) resolved.set(m, (byLang = new Map()));
  byLang.set(lang, { v, value });
  return value;
}

// Sözlüğün düzleştirilmiş metin listesi ("kimlik.yol" -> metin). Veritabanı tohumlama ve panel düzenleyicisi kullanır.
export function flattenMsg(id: string, m: { tr: unknown; en: unknown }): { key: string; tr: string; en: string }[] {
  const out = new Map<string, { key: string; tr: string; en: string }>();
  const walk = (x: unknown, p: string, lang: Lang) => {
    if (typeof x === 'string') { const r = out.get(p) ?? { key: p, tr: '', en: '' }; r[lang] = x; out.set(p, r); }
    else if (Array.isArray(x)) x.forEach((y, i) => walk(y, `${p}.${i}`, lang));
    else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) walk(y, `${p}.${k}`, lang);
  };
  walk(m.tr, id, 'tr'); walk(m.en, id, 'en');
  return [...out.values()];
}

// Veritabanı kayıtları İngilizce karşılıklarını `en` alanında saklar; eksik alanlar Türkçeye düşer.
export function localize<T extends object>(item: T, lang: Lang): T {
  const en = (item as { en?: Partial<T> }).en;
  if (lang !== 'en' || !en) return item;
  const out = { ...item } as Record<string, unknown>;
  for (const [k, v] of Object.entries(en)) if (v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)) out[k] = v;
  return out as T;
}

// Site ayarlarını dile göre seçer: İngilizcede home/about/faq/seo/texts, settings.en ile birleştirilir.
// Not: İngilizce kısa metinlerde Türkçe kayıtlı metin kullanılmaz; boşsa İngilizce varsayılana düşer.
export function localizeSettings<S extends { home: object; about: object; faq: unknown[]; seo: object; texts: Record<string, string>; contact: { hours: string }; en?: { contact?: { hours?: string }; home?: object; about?: object; faq?: unknown[]; seo?: object; texts?: Record<string, string> } }>(s: S, lang: Lang): S {
  if (lang !== 'en') return s;
  const en = s.en ?? {};
  const keep = <T extends object>(base: T, over?: object) => ({ ...base, ...Object.fromEntries(Object.entries(over ?? {}).filter(([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && !v.length))) }) as T;
  return { ...s, contact: { ...s.contact, hours: en.contact?.hours || s.contact.hours }, home: keep(s.home, en.home), about: keep(s.about, en.about), faq: en.faq?.length ? en.faq : s.faq, seo: keep(s.seo, en.seo), texts: en.texts ?? {} };
}

export const OG_LOCALE: Record<Lang, string> = { tr: 'tr_TR', en: 'en_US' };
export const INTL_LOCALE: Record<Lang, string> = { tr: 'tr-TR', en: 'en-GB' };
