'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { db, tx } from '@/lib/db';
import { getSettings, saveSettings } from '@/lib/data';
import { listUiTexts, saveUiText } from '@/lib/ui-texts';
import { getMediaMeta } from '@/lib/media';
import { localize, localizeSettings } from '@/lib/i18n';
import { EN_FIELDS } from '@/lib/translation';
import { TEXT_GROUPS, TEXT_DEFAULTS } from '@/lib/texts';
import { TEXT_DEFAULTS_EN } from '@/lib/seed-en/texts';
import { IMG_LINE } from '@/lib/format';
import { SERVICE_IMAGES } from '@/lib/site-images';

/* Canlı önizlemede tıklanan yazının ya da görselin veritabanındaki yerini bulup değiştirir. */

type Lang = 'tr' | 'en';
type P = (string | number)[];
type Doc = Record<string, unknown>;
const TABLES = {
  services: ['Hizmet', EN_FIELDS.service], projects: ['Proje', EN_FIELDS.project], posts: ['Blog', EN_FIELDS.post],
  packages: ['Paket', EN_FIELDS.package], refs: ['Referans', EN_FIELDS.ref],
} as const;
type Table = keyof typeof TABLES;
const seg = z.union([z.string().max(80), z.number().int().min(0).max(500)]);
const line = z.number().int().min(0).max(5000).optional();
const RefZ = z.union([
  z.object({ k: z.literal('ui'), key: z.string().max(200) }),
  z.object({ k: z.literal('set'), p: z.array(seg).min(1).max(6), l: line }),
  z.object({ k: z.literal('row'), t: z.enum(Object.keys(TABLES) as [Table, ...Table[]]), id: z.number().int().positive(), p: z.array(seg).min(1).max(6), l: line }),
]);
type Ref = z.infer<typeof RefZ>;

const DENIED = 'Oturum süresi doldu. Yeniden giriş yapın.';
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
// Yazı olmayan alanlar (adres, görsel, kategori, SEO…) buradan değiştirilemez.
const BLOCK = /^(id|slug|image|cover|url|accent|ogImage|heroImage\w*|email|whatsapp|category|projectCategory|status|saleMode|currency|seo\w*|focusKeyword|group|shots|sort|published|priceCents|sectorEn)$/;
const PREFIX = /^(#{2,3} |[-*] )/;
const MARKUP = /\*\*|!\[|\[[^\]]*\]\([^)]*\)/;
const plain = (l: string) => l.replace(/\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
const isLines = (p: P, v: string) => p[p.length - 1] === 'body' || v.includes('\n');
const filled = (v: Doc) => Object.fromEntries(Object.entries(v ?? {}).filter(([, x]) => typeof x === 'string' && x.trim()));

const getAt = (o: unknown, p: P): unknown => p.reduce<unknown>((x, k) => (x && typeof x === 'object' && Object.hasOwn(x, k) ? (x as Doc)[k] : undefined), o);
function setAt(o: Doc, p: P, v: unknown) {
  let x: Doc = o;
  for (const k of p.slice(0, -1)) { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; x = x[k] as Doc; }
  x[p[p.length - 1]] = v;
}

/* ---------- görünümler: sitede o dilde gösterilen değerler, saklandıkları yolla ---------- */
// Ayarlar: TR alanlar kökte, İngilizce karşılıklar (eksikse Türkçeye düşmüş hâliyle) "en" altında.
function settingsView() {
  const raw = structuredClone(getSettings()) as unknown as Doc & ReturnType<typeof getSettings>;
  const e = localizeSettings(raw, 'en');
  const view: Doc = {
    brandName: raw.brandName, contact: { phone: raw.contact.phone, address: raw.contact.address, hours: raw.contact.hours },
    home: raw.home, about: raw.about, faq: raw.faq, texts: { ...TEXT_DEFAULTS, ...filled(raw.texts) },
    en: structuredClone({ contact: { hours: e.contact.hours }, home: e.home, about: e.about, faq: e.faq, texts: { ...TEXT_DEFAULTS, ...TEXT_DEFAULTS_EN, ...filled(raw.en?.texts ?? {}) } }),
  };
  return { raw, view };
}
// Tek kayıt: Türkçe alanlar kökte, çevrilebilir alanların gösterilen İngilizcesi "en" altında.
function rowView(t: Table, raw: Doc): Doc {
  if (t === 'refs') return { ...raw, en: { sector: raw.sectorEn || raw.sector } };
  const loc = localize(raw, 'en') as Doc;
  return { ...raw, en: structuredClone(Object.fromEntries(TABLES[t][1].map((k) => [k, loc[k]]))) };
}
const rowsOf = (t: Table) => (db().prepare(`SELECT id, data FROM ${t}`).all() as { id: number; data: string }[]).map((r) => ({ id: r.id, raw: JSON.parse(r.data) as Doc }));
// Yazılan en küçük birim (alan): İngilizcede eksik alan Türkçesinden kopyalanıp yalnızca o alan saklanır.
const fieldOf = (k: 'set' | 'row', p: P) => {
  const off = p[0] === 'en' ? 1 : 0;
  return p.slice(0, off + (k === 'row' || p[off] === 'faq' || p[off] === 'brandName' ? 1 : 2));
};

/* ---------- etiketler ---------- */
const TEXT_LABELS: Record<string, string> = Object.fromEntries(TEXT_GROUPS.flatMap((g) => g.items.map(([k, l]) => [k, l])));
const NAMES: Record<string, string> = {
  home: 'Ana sayfa', about: 'Hakkımızda', faq: 'SSS', texts: 'Kısa yazılar', contact: 'İletişim', brandName: 'Marka adı', phone: 'Telefon', address: 'Adres', hours: 'Çalışma saatleri',
  heroTitle: 'İlk ekran başlığı', heroLead: 'İlk ekran açıklaması', servicesTitle: 'Hizmetler başlığı', servicesLead: 'Hizmetler açıklaması', projectsTitle: 'Projeler başlığı',
  processTitle: 'Süreç başlığı', packagesTitle: 'Paketler başlığı', blogTitle: 'Blog başlığı', faqTitle: 'SSS başlığı', closingTitle: 'Kapanış başlığı', closingButton: 'Kapanış düğmesi', marquee: 'Kayan şerit',
  title: 'Başlık', headline: 'Üst başlık', short: 'Kısa açıklama', benefit: 'Fayda', scope: 'Kapsam', deliverables: 'Teslimler', process: 'Süreç', q: 'soru', a: 'cevap', text: 'metin',
  lead: 'Giriş', values: 'Değerler', summary: 'Özet', excerpt: 'Özet', body: 'metin satırı', goal: 'Hedef', approach: 'Yaklaşım', outputs: 'Çıktılar',
  name: 'Ad', features: 'Özellikler', delivery: 'Teslim süresi', revisions: 'Revizyon', extras: 'Ek seçenekler', sector: 'Sektör',
};
const pathLabel = (p: P) => p.filter((x) => x !== 'en').map((x) => (typeof x === 'number' ? `${x + 1}.` : TEXT_LABELS[x] ?? NAMES[x] ?? x)).join(' › ') + (p[0] === 'en' ? ' (EN)' : '');

/* ---------- arama ---------- */
type Hit = { ref: string; label: string };
// Görünümdeki yazı yapraklarını gezer; çok satırlı metinde (body) satırları tek tek verir.
function walk(v: unknown, p: P, on: (p: P, text: string, l?: number, markup?: boolean) => void) {
  if (typeof v === 'string') {
    if (!isLines(p, v)) return on(p, norm(v));
    v.split('\n').forEach((raw, l) => {
      const t = raw.trim();
      if (!t || IMG_LINE.test(t)) return;
      const body = t.replace(PREFIX, '');
      on(p, norm(MARKUP.test(body) ? plain(body) : body), l, MARKUP.test(body));
    });
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...p, i], on));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!BLOCK.test(k)) walk(x, [...p, k], on);
}

/** Tıklanan öğeden dışa doğru aday yazılar (içteki önce). İlk eşleşen adayın sırası ve değiştirilebileceği yerler döner. */
export async function findTextAction(texts: string[], lang: Lang): Promise<{ index: number; refs: Hit[]; blocked?: string } | { error: string }> {
  if (!(await isAdmin())) return { error: DENIED };
  const cands = (Array.isArray(texts) ? texts : []).slice(0, 4).map((t) => norm(String(t)).slice(0, 2000));
  const en = lang === 'en';
  const ui = listUiTexts();
  const { view } = settingsView();
  const rows = (Object.keys(TABLES) as Table[]).flatMap((t) => rowsOf(t).map((r) => ({ t, ...r, view: rowView(t, r.raw) })));
  // İngilizcede: çevrilebilir alanlar "en" altından, iki dilde ortak alanlar (ör. referans adı) kökten aranır.
  const scope = (v: Doc, enKeys: readonly string[]): [unknown, P][] => (en
    ? [[v.en, ['en']], [Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'en' && !enKeys.includes(k))), []]]
    : [[Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'en')), []]]);

  for (const [index, text] of cands.entries()) {
    if (!text) continue;
    const refs: Hit[] = [], blocked: string[] = [];
    for (const g of ui) for (const it of g.items) {
      if (norm(en ? it.en : it.tr) === text) refs.push({ ref: JSON.stringify({ k: 'ui', key: it.key }), label: `Site yazısı: ${g.title} › ${it.key.split('.').slice(1).join('.')}` });
    }
    const collect = (base: Doc, label: (p: P) => string) => (p: P, s: string, l?: number, markup?: boolean) => {
      if (s !== text) return;
      if (markup) blocked.push(label(p));
      else refs.push({ ref: JSON.stringify({ ...base, p, l }), label: label(p) });
    };
    // Ayarlarda iki dilde ortak olanlar: marka adı, telefon, adres.
    const setScope: [unknown, P][] = en ? [[view.en, ['en']], [{ brandName: view.brandName, contact: { phone: getAt(view, ['contact', 'phone']), address: getAt(view, ['contact', 'address']) } }, []]] : scope(view, []);
    for (const [v, p] of setScope) walk(v, p, collect({ k: 'set' }, (q) => `Site yazısı: ${pathLabel(q)}`));
    for (const r of rows) {
      const name = String(r.raw.title ?? r.raw.name ?? r.id);
      for (const [v, p] of scope(r.view, TABLES[r.t][1])) walk(v, p, collect({ k: 'row', t: r.t, id: r.id }, (q) => `${TABLES[r.t][0]}: ${name} › ${pathLabel(q)}`));
    }
    if (refs.length || blocked.length) return { index, refs: refs.slice(0, 12), blocked: refs.length ? undefined : blocked[0] };
  }
  return { index: -1, refs: [] };
}

/* ---------- kaydetme ---------- */
// Yolun gösterdiği değeri yeni yazıyla değiştirir; yol geçerli bir yazı yaprağı (ya da biçimsiz satır) değilse false.
function replaceIn(view: Doc, p: P, l: number | undefined, value: string) {
  if (p.some((k) => typeof k === 'string' && BLOCK.test(k))) return false;
  const cur = getAt(view, p);
  if (typeof cur !== 'string' || isLines(p, cur) !== (l !== undefined)) return false;
  if (l === undefined) { setAt(view, p, value); return true; }
  const lines = cur.split('\n'), t = lines[l]?.trim();
  if (!t || IMG_LINE.test(t) || MARKUP.test(t.replace(PREFIX, ''))) return false;
  lines[l] = (t.match(PREFIX)?.[0] ?? '') + value;
  setAt(view, p, lines.join('\n'));
  return true;
}

/** Bulunan yer(ler)deki yazıyı değiştirir. Her referans güncel veriye karşı yeniden doğrulanır. */
export async function saveTextAction(refs: string[], raw: string, lang: Lang): Promise<{ ok: true; count: number } | { error: string }> {
  if (!(await isAdmin())) return { error: DENIED };
  const value = norm(String(raw ?? ''));
  if (!value) return { error: 'Yazı boş bırakılamaz.' };
  if (value.length > 2000) return { error: 'Yazı en fazla 2000 karakter olabilir.' };
  const parsed: Ref[] = [];
  for (const r of (Array.isArray(refs) ? refs : []).slice(0, 12)) {
    try { const v = RefZ.safeParse(JSON.parse(String(r))); if (v.success) { parsed.push(v.data); continue; } } catch {}
    return { error: 'Yazının yeri doğrulanamadı; sayfayı yenileyip tekrar deneyin.' };
  }
  if (!parsed.length) return { error: 'Değiştirilecek yer seçilmedi.' };

  const ui = new Map(listUiTexts().flatMap((g) => g.items.map((it) => [it.key, it] as const)));
  const set = settingsView();
  const setFields: P[] = [];
  const rows = new Map<string, { t: Table; id: number; raw: Doc; view: Doc; fields: P[] }>();
  const uiSaves: [string, string, string][] = [];
  for (const r of parsed) {
    const bad = { error: 'Bu yazı bu arada değişmiş ya da buradan düzenlenemiyor; sayfayı yenileyin.' };
    if (r.k === 'ui') {
      const it = ui.get(r.key);
      if (!it) return bad;
      uiSaves.push([r.key, lang === 'en' ? it.tr : value, lang === 'en' ? value : it.en]);
    } else if (r.k === 'set') {
      if (!replaceIn(set.view, r.p, r.l, value)) return bad;
      setFields.push(fieldOf('set', r.p));
    } else {
      const key = `${r.t}:${r.id}`;
      if (!rows.has(key)) {
        const row = db().prepare(`SELECT data FROM ${r.t} WHERE id = ?`).get(r.id) as { data: string } | undefined;
        if (!row) return bad;
        const raw = JSON.parse(row.data) as Doc;
        rows.set(key, { t: r.t, id: r.id, raw, view: rowView(r.t, raw), fields: [] });
      }
      const x = rows.get(key)!;
      if (!replaceIn(x.view, r.p, r.l, value)) return bad;
      x.fields.push(fieldOf('row', r.p));
    }
  }

  for (const [k, tr, en] of uiSaves) saveUiText(k, tr, en);
  // Yalnızca değişen alan saklanır; ör. İngilizcesi boş diğer alanlar Türkçeye düşmeye devam eder.
  for (const f of setFields) setAt(set.raw, f, getAt(set.view, f));
  const tops = [...new Set(setFields.map((f) => String(f[0])))];
  if (tops.length) saveSettings(Object.fromEntries(tops.map((k) => [k, set.raw[k]])));
  tx(() => {
    for (const x of rows.values()) {
      for (const f of x.fields) {
        if (x.t === 'refs' && f[0] === 'en') x.raw.sectorEn = getAt(x.view, ['en', 'sector']);
        else setAt(x.raw, f, getAt(x.view, f));
      }
      db().prepare(`UPDATE ${x.t} SET data = ? WHERE id = ?`).run(JSON.stringify(x.raw), x.id);
    }
  });
  revalidatePath('/', 'layout');
  return { ok: true, count: parsed.length };
}

/* ---------- görsel değiştirme ---------- */
const localImage = (v: unknown): v is string => typeof v === 'string' && v.length <= 300 && /^\/(img|media)\/[\w./-]+$/.test(v) && !v.includes('..') && !!getMediaMeta(v.slice(1));

/** Görselin içerikte ve ayarlarda geçtiği her yeri yenisiyle değiştirir; kaç yerin değiştiğini döndürür. */
const SET_LABELS: Record<string, string> = { home: 'Ana sayfa', about: 'Hakkımızda', seo: 'Paylaşım görseli' };

/** Görselin içerikte kullanıldığı yerler: aynı görsel birden çok yerdeyse önizleme hangisinin değişeceğini sorar. */
export async function imagePlacesAction(src: string): Promise<{ places: Hit[] } | { error: string }> {
  if (!(await isAdmin())) return { error: DENIED };
  if (!localImage(src)) return { places: [] };
  const has = (v: unknown) => JSON.stringify(v).includes(JSON.stringify(src).slice(1, -1));
  const places: Hit[] = [];
  for (const t of Object.keys(TABLES) as Table[]) for (const r of rowsOf(t)) {
    if (has(r.raw)) places.push({ ref: `row:${t}:${r.id}`, label: `${TABLES[t][0]}: ${String(r.raw.title ?? r.raw.name ?? r.id)}` });
  }
  const { imageMap, ...rest } = getSettings();
  for (const [k, v] of Object.entries(rest)) if (has(v)) places.push({ ref: `set:${k}`, label: SET_LABELS[k] ?? `Ayar: ${k}` });
  if (Object.values(SERVICE_IMAGES).includes(src) || Object.values(imageMap ?? {}).includes(src)) places.push({ ref: 'map', label: 'Hizmet detay fotoğrafı' });
  return { places };
}

/** only verilirse yalnızca o yerlerdeki kullanım değişir (ör. "row:projects:6", "set:home", "map"). */
export async function swapImageAction(oldSrc: string, newSrc: string, only?: string[]): Promise<{ count: number } | { error: string }> {
  if (!(await isAdmin())) return { error: DENIED };
  const scope = Array.isArray(only) ? only.filter((x) => typeof x === 'string' && x.length <= 80).slice(0, 50) : null;
  const pick = (ref: string) => !scope || scope.includes(ref);
  if (!localImage(oldSrc) || !localImage(newSrc)) return { error: 'Görsel medya kitaplığında bulunamadı.' };
  if (oldSrc === newSrc) return { error: 'Aynı görseli seçtiniz.' };
  if (oldSrc.startsWith('/img/marka/')) return { error: 'Logo buradan değiştirilmez: Medya → logo → “Değiştir” ile yeni dosyayı yükleyin.' };
  const meta = getMediaMeta(newSrc.slice(1))!;
  const dims = meta.width && meta.height ? ` "${meta.width}x${meta.height}"` : '';
  let count = 0;
  const swap = (v: unknown): unknown => {
    if (typeof v === 'string') {
      if (v === oldSrc) { count++; return newSrc; }
      if (!v.includes(oldSrc)) return v;
      // Yazı içindeki görsel satırları: açıklama korunur, ölçüler yeni görselden alınır.
      return v.split('\n').map((l) => { const m = l.trim().match(IMG_LINE); if (m?.[2] !== oldSrc) return l; count++; return `![${m[1]}](${newSrc}${dims})`; }).join('\n');
    }
    if (Array.isArray(v)) return v.map(swap);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)]));
    return v;
  };

  tx(() => {
    for (const t of Object.keys(TABLES) as Table[]) for (const r of rowsOf(t)) {
      if (!pick(`row:${t}:${r.id}`)) continue;
      const before = count, nd = swap(r.raw);
      if (count > before) db().prepare(`UPDATE ${t} SET data = ? WHERE id = ?`).run(JSON.stringify(nd), r.id);
    }
  });
  const { imageMap, ...rest } = getSettings();
  const patch: Doc = {};
  for (const [k, v] of Object.entries(rest)) { if (!pick(`set:${k}`)) continue; const before = count, nv = swap(v); if (count > before) patch[k] = nv; }
  // Kodda sabit görseller (hizmet fotoğrafları) settings.imageMap ile yönlendirilir; önceden yönlendirilmiş olanlar da güncellenir.
  const map = { ...imageMap };
  let mapped = false;
  if (pick('map')) {
    for (const [k, v] of Object.entries(map)) if (v === oldSrc) { map[k] = newSrc; mapped = true; }
    // Koddaki görsel de bir kullanım yeridir: aynı dosya içerikte de geçse bile hizmet fotoğrafı yönlendirilir.
    if (!mapped && Object.values(SERVICE_IMAGES).includes(oldSrc)) { map[oldSrc] = newSrc; mapped = true; }
  }
  for (const [k, v] of Object.entries(map)) if (k === v) delete map[k];
  if (mapped) { patch.imageMap = map; count++; }
  if (Object.keys(patch).length) saveSettings(patch);
  if (!count) return { error: 'Bu görsel sitenin kodunda sabit; Medya sayfasında görseli seçip “Değiştir” ile içeriğini yenileyin.' };
  revalidatePath('/', 'layout');
  return { count };
}
