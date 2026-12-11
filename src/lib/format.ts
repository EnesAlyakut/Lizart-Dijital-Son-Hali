// İstemci ve sunucuda ortak biçimlendirme yardımcıları.
import { INTL_LOCALE, type Lang } from './i18n';
export const formatPrice = (cents: number, currency = 'TRY', lang: Lang = 'tr') =>
  new Intl.NumberFormat(INTL_LOCALE[lang], { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(cents / 100);

export const formatDate = (iso: string | null | undefined, lang: Lang = 'tr') =>
  iso ? new Intl.DateTimeFormat(INTL_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : '';

export const formatDateTime = (iso: string | null | undefined, lang: Lang = 'tr') =>
  iso ? new Intl.DateTimeFormat(INTL_LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' }).format(new Date(iso)) : '';

/** Türkçe karakterleri sadeleştirip URL'ye uygun kısa ad üretir. */
export const slugify = (s: string) =>
  s.toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' } as Record<string, string>)[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

// Yazı içi görsel satırı: ![açıklama](/media/… "1200x800"). Yalnızca sitenin kendi görselleri kabul edilir.
export const IMG_LINE = /^!\[([^\]]*)\]\((\/(?:img|media)\/[\w./-]+)(?:\s+"(\d+)x(\d+)")?\)$/;
export type TextBlock = { type: 'h2' | 'h3' | 'li' | 'p' | 'img'; text: string; src?: string; w?: number; h?: number };

/** Satır bazlı basit metin: "## " ara başlık, "### " alt başlık, "- " madde, "![..](..)" görsel, diğerleri paragraf. */
export function toBlocks(body: string): TextBlock[] {
  return body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l): TextBlock => {
    const img = l.match(IMG_LINE);
    if (img) return { type: 'img', text: img[1], src: img[2], w: img[3] ? +img[3] : undefined, h: img[4] ? +img[4] : undefined };
    return l.startsWith('### ') ? { type: 'h3', text: l.slice(4) }
      : l.startsWith('## ') ? { type: 'h2', text: l.slice(3) }
        : /^[-*] /.test(l) ? { type: 'li', text: l.slice(2) }
          : { type: 'p', text: l };
  });
}

/** Satır içi biçim ağacı: **kalın** ve [bağlantı](adres) iç içe olabilir (**[a](/x)** ya da [**a**](/x)). */
export type Inline = { t: 'text'; v: string } | { t: 'b'; c: Inline[] } | { t: 'a'; href: string; c: Inline[] };
const INLINE = /\*\*((?:(?!\*\*)[\s\S])+)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g;

export function parseInline(text: string, inLink = false): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m[3] && inLink) continue; // bağlantı içinde bağlantı olmaz; düz metin kalır
    if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
    out.push(m[1] !== undefined ? { t: 'b', c: parseInline(m[1], inLink) } : { t: 'a', href: m[3], c: parseInline(m[2], true) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
  return out;
}

// Kendi kendini doğrulama (geliştirmede): iç içe biçimler doğru ağaca dönüşür.
if (process.env.NODE_ENV !== 'production') {
  const j = (s: string) => JSON.stringify(parseInline(s));
  console.assert(j('a **[b](/x)** c') === '[{"t":"text","v":"a "},{"t":"b","c":[{"t":"a","href":"/x","c":[{"t":"text","v":"b"}]}]},{"t":"text","v":" c"}]', 'parseInline kalın bağlantı');
  console.assert(j('[**b**](https://y.com/?q=1)') === '[{"t":"a","href":"https://y.com/?q=1","c":[{"t":"b","c":[{"t":"text","v":"b"}]}]}]', 'parseInline bağlantıda kalın');
  console.assert(j('**x** ve [y](javascript:alert(1))') === '[{"t":"b","c":[{"t":"text","v":"x"}]},{"t":"text","v":" ve [y](javascript:alert(1))"}]', 'parseInline güvensiz adres');
}

/** Okuma süresi ve kelime sayımı için görsel satırları hariç düz metin. */
export const textOnly = (body: string) => body.split(/\r?\n/).filter((l) => !IMG_LINE.test(l.trim())).join('\n');
