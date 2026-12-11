import 'server-only';
import crypto from 'node:crypto';
import { cache } from 'react';
import { db, now, tx } from './db';
import { DEFAULT_SETTINGS } from './seed';
import { progressOf, EN_FIELDS, type Progress } from './translation';
import { TEXT_DEFAULTS } from './texts';
import { listRefs } from './refs';
import { isLegalDraft } from './legal';
import { TEXT_DEFAULTS_EN } from './seed-en/texts';
import { localePath } from './i18n';
import type {
  Service, Package, Project, Post, LegalPage, Lead, LeadStatus, LeadType, Order, OrderItem, OrderStatus, SiteSettings,
} from './types';

type Row = { id: number; slug: string; data: string; sort: number; published: number };

/* ---------- Genel yardımcılar ---------- */
function mergeDeep<T>(base: T, over: unknown): T {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  if (over && typeof over === 'object') {
    for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
      out[k] = k in out ? mergeDeep(out[k], v) : v;
    }
  }
  return out as T;
}

function listTable<T>(table: 'services' | 'packages' | 'projects', all: boolean): T[] {
  const rows = db().prepare(`SELECT * FROM ${table} ${all ? '' : 'WHERE published = 1'} ORDER BY sort, id`).all() as Row[];
  return rows.map((r) => ({ ...JSON.parse(r.data), id: r.id, slug: r.slug, sort: r.sort, published: !!r.published }) as T);
}
function getFromTable<T>(table: 'services' | 'packages' | 'projects', slug: string, all: boolean): T | null {
  const r = db().prepare(`SELECT * FROM ${table} WHERE slug = ? ${all ? '' : 'AND published = 1'}`).get(slug) as Row | undefined;
  return r ? ({ ...JSON.parse(r.data), id: r.id, slug: r.slug, sort: r.sort, published: !!r.published } as T) : null;
}
function saveToTable<T extends { id?: number; slug: string; sort: number; published: boolean }>(table: 'services' | 'packages' | 'projects', item: T): number {
  const { id, slug, sort, published, ...rest } = item;
  // Formda İngilizce alan yoksa mevcut İngilizce karşılık korunur.
  if (id && !('en' in rest)) { const prev = db().prepare(`SELECT data FROM ${table} WHERE id = ?`).get(id) as { data: string } | undefined; const en = prev && JSON.parse(prev.data).en; if (en) Object.assign(rest, { en }); }
  const data = JSON.stringify(rest);
  if (id) {
    db().prepare(`UPDATE ${table} SET slug = ?, data = ?, sort = ?, published = ? WHERE id = ?`).run(slug, data, sort, published ? 1 : 0, id);
    return id;
  }
  const r = db().prepare(`INSERT INTO ${table} (slug, data, sort, published) VALUES (?, ?, ?, ?)`).run(slug, data, sort, published ? 1 : 0);
  return Number(r.lastInsertRowid);
}
const deleteFromTable = (table: string, id: number) => { db().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id); };
// Kaydın verilen dildeki kısa adı: İngilizcede varsa en.slug, yoksa ortak (Türkçe) kısa ad.
type Slugged = { id: number; slug: string; en?: { slug?: string } };
export const slugFor = (x: Omit<Slugged, 'id'>, lang: 'tr' | 'en') => (lang === 'en' && x.en?.slug) || x.slug;
// Türkçe ve İngilizce kısa adlar aynı adres alanını paylaşır (yanlış dilde gelen adres yönlendirilir), bu yüzden birlikte denetlenir.
const enSlugTaken = (list: Slugged[], slug: string, id?: number) => list.some((x) => x.id !== id && x.en?.slug === slug);
const slugTaken = (table: string, slug: string, id?: number) =>
  !!db().prepare(`SELECT 1 FROM ${table} WHERE slug = ? AND id != ?`).get(slug, id ?? 0);

/* ---------- Site ayarları ---------- */
// Bir istekte (layout, meta veri, sayfa) birkaç kez çağrılır; React cache() ile istek başına bir kez okunur.
export const getSettings = cache(function getSettings(): SiteSettings {
  const rows = db().prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
  const stored = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
  return mergeDeep(DEFAULT_SETTINGS, stored);
});
export function saveSettings(patch: Partial<SiteSettings>) {
  const st = db().prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  tx(() => { for (const [k, v] of Object.entries(patch)) st.run(k, JSON.stringify(v)); });
}

/* ---------- Hizmetler ---------- */
export const listServices = (all = false) => listTable<Service>('services', all);
export const getService = (slug: string, all = false) => getFromTable<Service>('services', slug, all);
export const getServiceById = (id: number) => listServices(true).find((s) => s.id === id) ?? null;
export const saveService = (s: Omit<Service, 'id'> & { id?: number }) => saveToTable('services', s);
export const deleteService = (id: number) => deleteFromTable('services', id);
export const serviceSlugTaken = (slug: string, id?: number) => slugTaken('services', slug, id) || enSlugTaken(listServices(true), slug, id);
export const findService = (slug: string) => getService(slug) ?? listServices().find((x) => x.en?.slug === slug) ?? null;

/* ---------- Paketler ---------- */
export const listPackages = (all = false) => listTable<Package>('packages', all);
export const getPackage = (slug: string, all = false) => getFromTable<Package>('packages', slug, all);
export const getPackageById = (id: number) => listPackages(true).find((p) => p.id === id) ?? null;
export const savePackage = (p: Omit<Package, 'id'> & { id?: number }) => saveToTable('packages', p);
export const deletePackage = (id: number) => deleteFromTable('packages', id);
export const packageSlugTaken = (slug: string, id?: number) => slugTaken('packages', slug, id);
/** Sepete eklenebilir mi? Yalnızca fiyatı tanımlı, satışa açık ve yayındaki paketler. */
export const isPurchasable = (p: Package) => p.published && p.saleMode === 'buy' && typeof p.priceCents === 'number' && p.priceCents > 0;

/* ---------- Projeler ---------- */
export function listProjects(opts: { all?: boolean; category?: string } = {}) {
  const list = listTable<Project>('projects', !!opts.all);
  return opts.category ? list.filter((p) => p.category === opts.category) : list;
}
export const getProject = (slug: string, all = false) => getFromTable<Project>('projects', slug, all);
export const getProjectById = (id: number) => listProjects({ all: true }).find((p) => p.id === id) ?? null;
export const saveProject = (p: Omit<Project, 'id'> & { id?: number }) => saveToTable('projects', p);
export const deleteProject = (id: number) => deleteFromTable('projects', id);
export const projectSlugTaken = (slug: string, id?: number) => slugTaken('projects', slug, id) || enSlugTaken(listProjects({ all: true }), slug, id);
export const findProject = (slug: string) => getProject(slug) ?? listProjects().find((x) => x.en?.slug === slug) ?? null;

/* ---------- Blog ---------- */
type PostRow = { id: number; slug: string; data: string; status: string; published_at: string | null; updated_at: string };
const toPost = (r: PostRow): Post => ({ ...JSON.parse(r.data), id: r.id, slug: r.slug, status: r.status, publishedAt: r.published_at, updatedAt: r.updated_at });
/** Yazının İngilizcesi var mı: başlık ve metin çevrilmemişse /en sitesinde hiç gösterilmez (Türkçe metin İngilizce sayfaya düşmesin). */
export const hasEnglish = (p: Post) => !!(p.en?.title?.trim() && p.en?.body?.trim());
// Adresteki kısa ad hangi dilin olursa olsun kaydı bulur; sayfa doğru dildeki adrese yönlendirir.
export const findPost = (slug: string): Post | null => getPost(slug) ?? listPosts().find((p) => p.en?.slug === slug) ?? null;

export function listPosts(opts: { all?: boolean; category?: string; limit?: number; lang?: 'tr' | 'en' } = {}): Post[] {
  const rows = db().prepare(`SELECT * FROM posts ${opts.all ? '' : "WHERE status = 'published'"} ORDER BY COALESCE(published_at, updated_at) DESC`).all() as PostRow[];
  let list = rows.map(toPost);
  if (opts.lang === 'en') list = list.filter(hasEnglish);
  if (opts.category) list = list.filter((p) => p.category === opts.category);
  return opts.limit ? list.slice(0, opts.limit) : list;
}
export function getPost(slug: string, all = false): Post | null {
  const r = db().prepare(`SELECT * FROM posts WHERE slug = ? ${all ? '' : "AND status = 'published'"}`).get(slug) as PostRow | undefined;
  return r ? toPost(r) : null;
}
export const getPostById = (id: number) => {
  const r = db().prepare('SELECT * FROM posts WHERE id = ?').get(id) as PostRow | undefined;
  return r ? toPost(r) : null;
};
export function savePost(p: Omit<Post, 'id' | 'updatedAt' | 'publishedAt'> & { id?: number }): number {
  const { id, slug, status, ...rest } = p;
  if (id && !('en' in rest)) { const en = getPostById(id)?.en; if (en) Object.assign(rest, { en }); }
  const data = JSON.stringify(rest);
  const t = now();
  if (id) {
    const prev = getPostById(id);
    const publishedAt = status === 'published' ? prev?.publishedAt ?? t : prev?.publishedAt ?? null;
    db().prepare('UPDATE posts SET slug = ?, data = ?, status = ?, published_at = ?, updated_at = ? WHERE id = ?').run(slug, data, status, publishedAt, t, id);
    return id;
  }
  const r = db().prepare('INSERT INTO posts (slug, data, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?)').run(slug, data, status, status === 'published' ? t : null, t);
  return Number(r.lastInsertRowid);
}
export const deletePost = (id: number) => deleteFromTable('posts', id);
export const postSlugTaken = (slug: string, id?: number) => slugTaken('posts', slug, id) || enSlugTaken(listPosts({ all: true }), slug, id);

/* ---------- Yasal sayfalar ---------- */
type LegalRow = { slug: string; title: string; body: string; updated_at: string };
const toLegal = (r: LegalRow): LegalPage => ({ slug: r.slug, title: r.title, body: r.body, updatedAt: r.updated_at });
export const listLegal = () => (db().prepare('SELECT * FROM legal_pages ORDER BY slug').all() as LegalRow[]).map(toLegal);
export function getLegal(slug: string) {
  const r = db().prepare('SELECT * FROM legal_pages WHERE slug = ?').get(slug) as LegalRow | undefined;
  return r ? toLegal(r) : null;
}
// Yasal sayfaların İngilizcesi ayarlarda (legalEn) slug'a göre tutulur.
export function getLegalEn(slug: string) { const r = db().prepare("SELECT value FROM settings WHERE key = 'legalEn'").get() as { value: string } | undefined; return r ? (JSON.parse(r.value) as Record<string, { title: string; body: string }>)[slug] ?? null : null; }
export function saveLegalEn(slug: string, v: { title: string; body: string }) { const r = db().prepare("SELECT value FROM settings WHERE key = 'legalEn'").get() as { value: string } | undefined; const all = r ? JSON.parse(r.value) : {}; all[slug] = v; db().prepare("INSERT INTO settings (key, value) VALUES ('legalEn', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(all)); }
export const saveLegal = (p: { slug: string; title: string; body: string }) =>
  db().prepare('UPDATE legal_pages SET title = ?, body = ?, updated_at = ? WHERE slug = ?').run(p.title, p.body, now(), p.slug);

/* ---------- Talepler (teklif ve iletişim) ---------- */
type LeadRow = { id: number; type: LeadType; data: string; status: LeadStatus; created_at: string };
const toLead = (r: LeadRow): Lead => ({ note: '', ...JSON.parse(r.data), id: r.id, type: r.type, status: r.status, createdAt: r.created_at });
export function createLead(l: Omit<Lead, 'id' | 'status' | 'note' | 'createdAt'>): number {
  const { type, ...rest } = l;
  const r = db().prepare('INSERT INTO leads (type, data, status, created_at) VALUES (?, ?, ?, ?)').run(type, JSON.stringify({ ...rest, note: '' }), 'new', now());
  return Number(r.lastInsertRowid);
}
export function listLeads(opts: { type?: LeadType; status?: LeadStatus } = {}): Lead[] {
  const rows = db().prepare('SELECT * FROM leads ORDER BY id DESC').all() as LeadRow[];
  return rows.map(toLead).filter((l) => (!opts.type || l.type === opts.type) && (!opts.status || l.status === opts.status));
}
export function getLead(id: number) {
  const r = db().prepare('SELECT * FROM leads WHERE id = ?').get(id) as LeadRow | undefined;
  return r ? toLead(r) : null;
}
export function updateLead(id: number, patch: { status?: LeadStatus; note?: string }) {
  const l = getLead(id);
  if (!l) return;
  const { id: _i, type: _t, status, createdAt: _c, ...data } = { ...l, ...patch };
  db().prepare('UPDATE leads SET status = ?, data = ? WHERE id = ?').run(status, JSON.stringify(data), id);
}

/* ---------- Siparişler ---------- */
type OrderRow = { id: number; code: string; data: string; status: OrderStatus; payment_mode: 'test' | 'live'; created_at: string; updated_at: string };
const toOrder = (r: OrderRow): Order => ({ ...JSON.parse(r.data), id: r.id, code: r.code, status: r.status, paymentMode: r.payment_mode, createdAt: r.created_at, updatedAt: r.updated_at });
export function createOrder(o: { name: string; email: string; phone: string; company: string; note: string; items: OrderItem[]; currency: string; paymentProvider: string; paymentMode: 'test' | 'live' }): Order {
  const code = `LZ-${crypto.randomBytes(9).toString('base64url').toUpperCase()}`;
  const totalCents = o.items.reduce((n, i) => n + i.lineCents, 0);
  const { paymentMode, ...rest } = o;
  const data = { ...rest, totalCents, paymentRef: '', verifiedAt: null };
  const t = now();
  const r = db().prepare('INSERT INTO orders (code, data, status, payment_mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(code, JSON.stringify(data), 'pending', paymentMode, t, t);
  addOrderEvent(Number(r.lastInsertRowid), 'created', `Sipariş oluşturuldu (${paymentMode === 'test' ? 'test modu' : 'canlı'})`);
  return getOrderByCode(code)!;
}
export function getOrderByCode(code: string) {
  const r = db().prepare('SELECT * FROM orders WHERE code = ?').get(code) as OrderRow | undefined;
  return r ? toOrder(r) : null;
}
export function getOrderById(id: number) {
  const r = db().prepare('SELECT * FROM orders WHERE id = ?').get(id) as OrderRow | undefined;
  return r ? toOrder(r) : null;
}
export const listOrders = () => (db().prepare('SELECT * FROM orders ORDER BY id DESC').all() as OrderRow[]).map(toOrder);
/** Ödeme durumunu değiştirir. "paid" yalnızca ödeme sağlayıcısı doğrulaması (verified) ile işaretlenir. */
export function setOrderStatus(id: number, status: OrderStatus, opts: { verified?: boolean; ref?: string; by: string }) {
  const o = getOrderById(id);
  if (!o) return;
  const { id: _i, code: _c, status: _s, paymentMode: _m, createdAt: _cr, updatedAt: _u, ...data } = o;
  if (opts.ref) data.paymentRef = opts.ref;
  if (opts.verified) data.verifiedAt = now();
  db().prepare('UPDATE orders SET status = ?, data = ?, updated_at = ? WHERE id = ?').run(status, JSON.stringify(data), now(), id);
  addOrderEvent(id, 'status', `${opts.by}: durum "${status}"${opts.verified ? ' (sağlayıcı doğruladı)' : ''}`);
}
export const addOrderEvent = (orderId: number, kind: string, detail: string) =>
  db().prepare('INSERT INTO order_events (order_id, kind, detail, created_at) VALUES (?, ?, ?, ?)').run(orderId, kind, detail, now());
export const listOrderEvents = (orderId: number) =>
  db().prepare('SELECT kind, detail, created_at AS createdAt FROM order_events WHERE order_id = ? ORDER BY id').all(orderId) as { kind: string; detail: string; createdAt: string }[];

/* ---------- Kötüye kullanım sınırı ---------- */
/** Anahtar başına pencere içinde en fazla `limit` istek. İzin varsa true döner. */
export function rateLimit(key: string, limit: number, windowSec: number): boolean {
  const t = Math.floor(Date.now() / 1000);
  const r = db().prepare('SELECT window_start, count FROM rate_limits WHERE key = ?').get(key) as { window_start: number; count: number } | undefined;
  if (!r || t - r.window_start >= windowSec) {
    db().prepare('INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET window_start = excluded.window_start, count = 1').run(key, t);
    return true;
  }
  if (r.count >= limit) return false;
  db().prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').run(key);
  return true;
}

/* ---------- Panel özeti ---------- */
export function dashboardCounts() {
  const q = (sql: string) => (db().prepare(sql).get() as { n: number }).n;
  return {
    newLeads: q("SELECT COUNT(*) AS n FROM leads WHERE status = 'new'"),
    leads: q('SELECT COUNT(*) AS n FROM leads'),
    orders: q('SELECT COUNT(*) AS n FROM orders'),
    paidOrders: q("SELECT COUNT(*) AS n FROM orders WHERE status = 'paid'"),
    services: q('SELECT COUNT(*) AS n FROM services'),
    projects: q('SELECT COUNT(*) AS n FROM projects'),
    solutions: q("SELECT COUNT(*) AS n FROM projects WHERE json_extract(data, '$.isSolution') = 1"),
    refs: q('SELECT COUNT(*) AS n FROM refs'),
    packages: q('SELECT COUNT(*) AS n FROM packages'),
    posts: q('SELECT COUNT(*) AS n FROM posts'),
    drafts: q("SELECT COUNT(*) AS n FROM posts WHERE status = 'draft'"),
  };
}

/* ---------- Çeviri özeti (salt okunur) ---------- */
export type TranslationItem = { group: string; title: string; progress: Progress; view: string | null; edit: string };
export function translationSummary(): TranslationItem[] {
  const s = getSettings(), e = s.en ?? {};
  const out: TranslationItem[] = [];
  const add = (group: string, title: string, progress: Progress, view: string | null, edit: string) => out.push({ group, title, progress, view, edit });
  for (const x of listServices(true)) add('Hizmetler', x.title, progressOf(x, x.en, EN_FIELDS.service), x.published ? localePath('en', `/hizmetler/${slugFor(x, 'en')}`) : null, `/yonetim/hizmetler/${x.id}?dil=en`);
  for (const x of listPackages(true)) add('Paketler', x.name, progressOf(x, x.en, EN_FIELDS.package), x.published ? localePath('en', '/paketler') : null, `/yonetim/paketler/${x.id}?dil=en`);
  for (const x of listProjects({ all: true })) add('Projeler', x.title, progressOf(x, x.en, EN_FIELDS.project), x.published ? localePath('en', `/projeler/${slugFor(x, 'en')}`) : null, `/yonetim/projeler/${x.id}?dil=en`);
  for (const x of listPosts({ all: true })) add('Blog yazıları', x.title, progressOf(x, x.en, EN_FIELDS.post), x.status === 'published' ? localePath('en', `/blog/${slugFor(x, 'en')}`) : null, `/yonetim/blog/${x.id}?dil=en`);
  for (const x of listRefs(true)) add('Referanslar', x.name, progressOf(x, { sector: x.sectorEn }, EN_FIELDS.ref), x.published ? localePath('en', '/referanslar') : null, `/yonetim/referanslar/${x.id}`);
  // Taslak (şirket bilgisi eksik) yasal metin sitede gizlidir; İngilizce metni çevrilmiş sayılmaz.
  for (const x of listLegal()) { const le = getLegalEn(x.slug); const draft = isLegalDraft(x.body) || isLegalDraft(le?.body ?? ''); add('Yasal sayfalar', x.title, progressOf(x, le ? { ...le, body: draft ? '' : le.body } : undefined, EN_FIELDS.legal), localePath('en', `/yasal/${x.slug}`), '/yonetim/sayfalar?dil=en'); }
  add('Hakkımızda', s.about.title, progressOf(s.about, e.about, EN_FIELDS.about), localePath('en', '/hakkimizda'), '/yonetim/sayfalar?dil=en');
  const home = '/yonetim/ana-sayfa?dil=en';
  add('Ana sayfa metinleri', 'Ana sayfa yazıları', progressOf(s.home, e.home, Object.keys(s.home).filter((k) => !k.startsWith('heroImage'))), '/en', home);
  // Kısa yazılarda kodda tanımlı İngilizce varsayılan da çevrilmiş sayılır.
  add('Ana sayfa metinleri', 'Kısa yazılar (menü, düğme, bölüm)', progressOf({ ...TEXT_DEFAULTS, ...s.texts }, { ...TEXT_DEFAULTS_EN, ...e.texts }, Object.keys(TEXT_DEFAULTS)), '/en', home);
  add('Ana sayfa metinleri', 'Sık sorulan sorular', { done: Math.min(e.faq?.length ?? 0, s.faq.length), total: s.faq.length }, '/en', home);
  add('Ana sayfa metinleri', 'Varsayılan SEO', progressOf(s.seo, e.seo, ['seoTitle', 'seoDescription']), null, home);
  return out;
}
