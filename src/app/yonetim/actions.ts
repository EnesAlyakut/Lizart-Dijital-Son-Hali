'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin, login, logout } from '@/lib/auth';
import * as data from '@/lib/data';
import { slugify } from '@/lib/format';
import { activeProvider } from '@/lib/payments';
import { LEAD_STATUSES, ORDER_STATUSES, POST_CATEGORIES, PROJECT_CATEGORIES } from '@/lib/types';
import type { SiteSettings } from '@/lib/types';
import { TEXT_GROUPS, HOME_SECTIONS } from '@/lib/texts';

/* ---------- yardımcılar ---------- */
async function must() { if (!(await isAdmin())) redirect('/yonetim/giris'); }
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const lines = (fd: FormData, k: string) => s(fd, k).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const pairs = (fd: FormData, k: string) => lines(fd, k).map((l) => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()] as const; }).filter(([a, b]) => a && b);
const bool = (fd: FormData, k: string) => fd.get(k) === 'on';
const num = (fd: FormData, k: string) => Number(s(fd, k)) || 0;
const done = (to: string, msg: string): never => { revalidatePath('/', 'layout'); redirect(`${to}${to.includes('?') ? '&' : '?'}ok=${encodeURIComponent(msg)}`); };
const fail = (to: string, msg: string): never => redirect(`${to}${to.includes('?') ? '&' : '?'}hata=${encodeURIComponent(msg)}`);
const imagePath = z.string().max(300).refine((v) => !v || /^\/(img|media)\/[\w./-]+$/.test(v) || /^https:\/\//.test(v), 'Görsel yolu /img/... ya da /media/... ile başlamalı.');
// Paylaşım görseli: /img, /media, https:// ya da varsayılan /og.png.
const ogPath = imagePath.or(z.literal('/og.png'));
const seoOf = (fd: FormData, back: string) => {
  if (!ogPath.safeParse(s(fd, 'ogImage')).success) fail(back, 'Paylaşım görseli yolu geçersiz.');
  return { seoTitle: s(fd, 'seoTitle').slice(0, 70), seoDescription: s(fd, 'seoDescription').slice(0, 170), ogImage: s(fd, 'ogImage') };
};
function slugFrom(fd: FormData, fallback: string) { return slugify(s(fd, 'slug') || fallback); }
const enSeo = (fd: FormData) => ({ seoTitle: s(fd, 'en_seoTitle').slice(0, 70), seoDescription: s(fd, 'en_seoDescription').slice(0, 170) });
/** İngilizce karşılık: boş alanlar atılır (sitede Türkçeye düşer). Kayıtta İngilizce yoksa ve form boşsa "en" hiç yazılmaz. */
// İngilizce kısa ad (en_slug): yazılmadıysa İngilizce addan oluşur; Türkçesiyle aynıysa ayrıca saklanmaz.
function enSlugOf(fd: FormData, slug: string, back: string, taken: (slug: string) => boolean, titleField = 'en_title') {
  const e = slugify(s(fd, 'en_slug') || s(fd, titleField));
  if (!e || e === slug) return '';
  if (taken(e)) fail(`${back}?dil=en`, 'İngilizce URL başka bir kayıtta kullanılıyor.');
  return e;
}
function enOf<T extends Record<string, unknown>>(o: T, prev: unknown): { en?: Partial<T> } {
  const en = Object.fromEntries(Object.entries(o).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : !!v))) as Partial<T>;
  return Object.keys(en).length || prev ? { en } : {};
}

/* ---------- oturum ---------- */
export async function loginAction(fd: FormData) {
  const r = await login(s(fd, 'email'), String(fd.get('password') ?? ''));
  if (r === 'ok') redirect('/yonetim');
  const msg = { invalid: 'E-posta ya da şifre hatalı.', limited: 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.', unconfigured: 'Yönetici bilgileri ayarlanmamış (.env.local).' }[r];
  redirect(`/yonetim/giris?hata=${encodeURIComponent(msg)}`);
}
export async function logoutAction() { await logout(); redirect('/yonetim/giris'); }

/* ---------- talepler ---------- */
export async function updateLeadAction(fd: FormData) {
  await must();
  const id = num(fd, 'id');
  const status = s(fd, 'status');
  if (!LEAD_STATUSES.some((x) => x.id === status)) fail(`/yonetim/talepler/${id}`, 'Geçersiz durum.');
  data.updateLead(id, { status: status as never, note: s(fd, 'note').slice(0, 4000) });
  done(`/yonetim/talepler/${id}`, 'Talep güncellendi.');
}

/* ---------- siparişler ---------- */
// "paid" elle verilemez: yalnızca ödeme sağlayıcısının doğrulaması bu durumu yazar.
const MANUAL_ORDER = ['pending', 'cancelled', 'refunded'];
export async function updateOrderAction(fd: FormData) {
  await must();
  const id = num(fd, 'id');
  const status = s(fd, 'status');
  if (!MANUAL_ORDER.includes(status) || !ORDER_STATUSES.some((x) => x.id === status)) fail(`/yonetim/siparisler/${id}`, 'Bu durum panelden verilemez.');
  data.setOrderStatus(id, status as never, { by: 'yönetici' });
  done(`/yonetim/siparisler/${id}`, 'Sipariş durumu güncellendi.');
}

/* ---------- hizmetler ---------- */
export async function saveServiceAction(fd: FormData) {
  await must();
  const id = num(fd, 'id') || undefined;
  const title = s(fd, 'title');
  const back = `/yonetim/hizmetler/${id ?? 'yeni'}`;
  const slug = slugFrom(fd, title);
  const v = z.object({ title: z.string().min(2).max(80), slug: z.string().min(2), headline: z.string().min(2).max(160), short: z.string().min(2).max(300), image: imagePath, cat: z.enum(PROJECT_CATEGORIES.map((c) => c.id) as [string, ...string[]]) })
    .safeParse({ title, slug, headline: s(fd, 'headline'), short: s(fd, 'short'), image: s(fd, 'image'), cat: s(fd, 'projectCategory') });
  if (!v.success) fail(back, 'Ad, başlık, kısa açıklama ve kategori zorunludur; görsel yolu geçerli olmalı.');
  if (data.serviceSlugTaken(slug, id)) fail(back, 'Bu URL başka bir hizmette kullanılıyor.');
  const newId = data.saveService({
    id, slug, title, headline: s(fd, 'headline'), short: s(fd, 'short'), benefit: s(fd, 'benefit'),
    scope: lines(fd, 'scope'), deliverables: lines(fd, 'deliverables'),
    process: pairs(fd, 'process').map(([title, text]) => ({ title, text })), faq: pairs(fd, 'faq').map(([q, a]) => ({ q, a })),
    image: s(fd, 'image') || '/img/foto/web-hero.webp', accent: '#93C572', projectCategory: s(fd, 'projectCategory') as never,
    sort: num(fd, 'sort'), published: bool(fd, 'published'), ...seoOf(fd, back),
    ...enOf({
      slug: enSlugOf(fd, slug, back, (e) => data.serviceSlugTaken(e, id)), title: s(fd, 'en_title').slice(0, 80), headline: s(fd, 'en_headline').slice(0, 160), short: s(fd, 'en_short').slice(0, 300), benefit: s(fd, 'en_benefit'),
      scope: lines(fd, 'en_scope'), deliverables: lines(fd, 'en_deliverables'),
      process: pairs(fd, 'en_process').map(([title, text]) => ({ title, text })), faq: pairs(fd, 'en_faq').map(([q, a]) => ({ q, a })), ...enSeo(fd),
    }, id && data.getServiceById(id)?.en),
  });
  done(`/yonetim/hizmetler/${newId}`, 'Hizmet kaydedildi.');
}
export async function deleteServiceAction(fd: FormData) { await must(); data.deleteService(num(fd, 'id')); done('/yonetim/hizmetler', 'Hizmet silindi.'); }

/* ---------- paketler ---------- */
export async function savePackageAction(fd: FormData) {
  await must();
  const id = num(fd, 'id') || undefined;
  const name = s(fd, 'name');
  const back = `/yonetim/paketler/${id ?? 'yeni'}`;
  if (name.length < 2) fail(back, 'Paket adı zorunludur.');
  const slug = slugFrom(fd, name);
  if (data.packageSlugTaken(slug, id)) fail(back, 'Bu URL başka bir pakette kullanılıyor.');
  const priceRaw = s(fd, 'price').replace(/\./g, '').replace(',', '.');
  const price = priceRaw ? Number(priceRaw) : null;
  if (price !== null && (!Number.isFinite(price) || price < 0 || price > 10_000_000)) fail(back, 'Fiyat geçerli bir sayı olmalı.');
  const saleMode = s(fd, 'saleMode') === 'buy' ? 'buy' : 'quote';
  if (saleMode === 'buy' && !(price && price > 0)) fail(back, '“Satın al” modu için fiyat girmelisiniz.');
  if (saleMode === 'buy' && activeProvider()?.mode !== 'live') fail(back, 'Ödeme sağlayıcısı bağlı değil; paketi “Satın al” moduna almak için önce canlı ödeme sağlayıcısını bağlayın.');
  const extras = pairs(fd, 'extras').map(([n, p], i) => ({ id: `${slugify(n) || 'ek'}-${i}`, name: n, priceCents: Math.round((Number(p.replace(/\./g, '').replace(',', '.')) || 0) * 100) }));
  const newId = data.savePackage({
    id, slug, name, summary: s(fd, 'summary'), features: lines(fd, 'features'), priceCents: price === null ? null : Math.round(price * 100),
    currency: 'TRY', saleMode, delivery: s(fd, 'delivery'), revisions: s(fd, 'revisions'), extras, featured: bool(fd, 'featured'),
    sort: num(fd, 'sort'), published: bool(fd, 'published'),
    ...enOf({ name: s(fd, 'en_name'), summary: s(fd, 'en_summary'), features: lines(fd, 'en_features'), delivery: s(fd, 'en_delivery'), revisions: s(fd, 'en_revisions') }, id && data.getPackageById(id)?.en),
  });
  done(`/yonetim/paketler/${newId}`, 'Paket kaydedildi.');
}
export async function deletePackageAction(fd: FormData) { await must(); data.deletePackage(num(fd, 'id')); done('/yonetim/paketler', 'Paket silindi.'); }

/* ---------- projeler ---------- */
export async function saveProjectAction(fd: FormData) {
  await must();
  const id = num(fd, 'id') || undefined;
  const title = s(fd, 'title');
  const back = `/yonetim/projeler/${id ?? 'yeni'}`;
  const slug = slugFrom(fd, title);
  if (title.length < 2 || !PROJECT_CATEGORIES.some((c) => c.id === s(fd, 'category'))) fail(back, 'Başlık ve kategori zorunludur.');
  if (!imagePath.safeParse(s(fd, 'image')).success) fail(back, 'Görsel yolu geçersiz.');
  if (data.projectSlugTaken(slug, id)) fail(back, 'Bu URL başka bir projede kullanılıyor.');
  const newId = data.saveProject({
    id, slug, title, category: s(fd, 'category') as never, summary: s(fd, 'summary'), body: s(fd, 'body'), goal: s(fd, 'goal'), approach: s(fd, 'approach'),
    outputs: lines(fd, 'outputs'), image: s(fd, 'image') || '/img/foto/web-detay.webp', isConcept: bool(fd, 'isConcept'), isSolution: bool(fd, 'isSolution'), sort: num(fd, 'sort'), published: bool(fd, 'published'), ...seoOf(fd, back),
    ...enOf({ slug: enSlugOf(fd, slug, back, (e) => data.projectSlugTaken(e, id)), title: s(fd, 'en_title'), summary: s(fd, 'en_summary'), body: s(fd, 'en_body'), goal: s(fd, 'en_goal'), approach: s(fd, 'en_approach'), outputs: lines(fd, 'en_outputs'), ...enSeo(fd) }, id && data.getProjectById(id)?.en),
  });
  done(`/yonetim/projeler/${newId}`, 'Proje kaydedildi.');
}
export async function deleteProjectAction(fd: FormData) { await must(); data.deleteProject(num(fd, 'id')); done('/yonetim/projeler', 'Proje silindi.'); }

/* ---------- blog ---------- */
export async function savePostAction(fd: FormData) {
  await must();
  const id = num(fd, 'id') || undefined;
  const title = s(fd, 'title');
  const back = `/yonetim/blog/${id ?? 'yeni'}`;
  if (title.length < 2) fail(back, 'Başlık zorunludur.');
  const category = s(fd, 'category');
  if (!(POST_CATEGORIES as readonly string[]).includes(category)) fail(back, 'Kategori seçin.');
  if (!imagePath.safeParse(s(fd, 'cover')).success) fail(back, 'Kapak görseli yolu geçersiz.');
  const slug = slugFrom(fd, title);
  if (data.postSlugTaken(slug, id)) fail(back, 'Bu URL başka bir yazıda kullanılıyor.');
  const enSlug = enSlugOf(fd, slug, back, (e) => data.postSlugTaken(e, id));
  const status = s(fd, 'intent') === 'publish' ? 'published' : s(fd, 'intent') === 'unpublish' ? 'draft' : (id ? data.getPostById(id)?.status ?? 'draft' : 'draft');
  const newId = data.savePost({ id, slug, title, category, excerpt: s(fd, 'excerpt'), body: s(fd, 'body'), focusKeyword: s(fd, 'focusKeyword').slice(0, 80), cover: s(fd, 'cover') || '/img/foto/web-hero.webp', status, ...seoOf(fd, back),
    ...enOf({ slug: enSlug, title: s(fd, 'en_title'), category: s(fd, 'en_category').slice(0, 60), excerpt: s(fd, 'en_excerpt'), body: s(fd, 'en_body'), focusKeyword: s(fd, 'en_focusKeyword').slice(0, 80), ...enSeo(fd) }, id && data.getPostById(id)?.en),
  });
  done(`/yonetim/blog/${newId}`, status === 'published' ? 'Yazı yayında.' : 'Yazı taslak olarak kaydedildi.');
}
export async function deletePostAction(fd: FormData) { await must(); data.deletePost(num(fd, 'id')); done('/yonetim/blog', 'Yazı silindi.'); }

/* ---------- sayfalar ve ayarlar ---------- */
export async function saveLegalAction(fd: FormData) {
  await must();
  const slug = s(fd, 'slug');
  if (!data.getLegal(slug)) fail('/yonetim/sayfalar', 'Sayfa bulunamadı.');
  data.saveLegal({ slug, title: s(fd, 'title') || slug, body: s(fd, 'body') });
  const en = { title: s(fd, 'en_title'), body: s(fd, 'en_body') };
  if (en.title || en.body || data.getLegalEn(slug)) data.saveLegalEn(slug, en);
  done('/yonetim/sayfalar', 'Sayfa kaydedildi.');
}
export async function saveAboutAction(fd: FormData) {
  await must();
  if (!imagePath.safeParse(s(fd, 'image')).success) fail('/yonetim/sayfalar', 'Görsel yolu geçersiz.');
  data.saveSettings({ about: { title: s(fd, 'title'), lead: s(fd, 'lead'), body: s(fd, 'body'), image: s(fd, 'image') || '/img/foto/studyo.webp', values: pairs(fd, 'values').map(([title, text]) => ({ title, text })) } });
  const curEn = data.getSettings().en ?? {};
  data.saveSettings({ en: { ...curEn, about: enOf({ title: s(fd, 'en_title'), lead: s(fd, 'en_lead'), body: s(fd, 'en_body'), values: pairs(fd, 'en_values').map(([title, text]) => ({ title, text })) }, true).en } });
  done('/yonetim/sayfalar', 'Hakkımızda içeriği kaydedildi.');
}
export async function saveHomeAction(fd: FormData) {
  await must();
  const cur = data.getSettings().home;
  const home = Object.fromEntries(Object.keys(cur).map((k) => [k, k === 'marquee' ? lines(fd, k) : s(fd, k) || (cur as Record<string, unknown>)[k]])) as SiteSettings['home'];
  for (const k of ['heroImageWeb', 'heroImagePoster', 'heroImageVideo', 'heroImageApp'] as const) if (!imagePath.safeParse(home[k]).success) fail('/yonetim/ana-sayfa', 'Görsel yolu geçersiz.');
  const texts = Object.fromEntries(TEXT_GROUPS.flatMap((g) => g.items.map(([k]) => [k, s(fd, `t:${k}`).slice(0, 600)])).filter(([, v]) => v));
  const known = new Set<string>(HOME_SECTIONS.map((x) => x.id));
  const homeSections = fd.getAll('sections').map(String).map((v) => { const [id, vis] = v.split(':'); return { id, visible: vis === '1' }; }).filter((x) => known.has(x.id));
  const curEn = data.getSettings().en ?? {};
  const enHome = Object.fromEntries(Object.keys(cur).filter((k) => !k.startsWith('heroImage')).map((k) => [k, k === 'marquee' ? lines(fd, `en_${k}`) : s(fd, `en_${k}`)]));
  const enTexts = Object.fromEntries(TEXT_GROUPS.flatMap((g) => g.items.map(([k]) => [k, s(fd, `en_t:${k}`).slice(0, 600)])).filter(([, v]) => v));
  const en = { ...curEn, home: enOf(enHome, true).en, faq: pairs(fd, 'en_faq').map(([q, a]) => ({ q, a })), texts: enTexts, seo: enOf(enSeo(fd), true).en };
  data.saveSettings({ home, faq: pairs(fd, 'faq').map(([q, a]) => ({ q, a })), texts, homeSections, en });
  done('/yonetim/ana-sayfa', 'Değişiklikler yayınlandı.');
}
export async function saveSettingsAction(fd: FormData) {
  await must();
  const url = z.string().max(300).refine((v) => !v || /^https:\/\//.test(v), 'Bağlantılar https:// ile başlamalı.');
  const em = z.string().max(160).refine((v) => !v || z.string().email().safeParse(v).success, 'E-posta geçersiz.');
  const socials = { instagram: s(fd, 'instagram'), linkedin: s(fd, 'linkedin'), youtube: s(fd, 'youtube'), behance: s(fd, 'behance') };
  if (!em.safeParse(s(fd, 'email')).success) fail('/yonetim/ayarlar', 'E-posta adresi geçersiz.');
  if (Object.values(socials).some((v) => !url.safeParse(v).success)) fail('/yonetim/ayarlar', 'Sosyal medya bağlantıları https:// ile başlamalı.');
  if (!ogPath.safeParse(s(fd, 'ogImage')).success) fail('/yonetim/ayarlar', 'Paylaşım görseli yolu geçersiz.');
  data.saveSettings({
    contact: { email: s(fd, 'email'), phone: s(fd, 'phone'), whatsapp: s(fd, 'whatsapp').replace(/[^\d]/g, ''), address: s(fd, 'address'), hours: s(fd, 'hours') },
    socials,
    seo: { seoTitle: s(fd, 'seoTitle').slice(0, 70), seoDescription: s(fd, 'seoDescription').slice(0, 170), ogImage: s(fd, 'ogImage') || '/og.png' },
    // İngilizce ayarların diğer bölümleri (ana sayfa, hakkımızda…) korunur; yalnızca çalışma saatleri güncellenir.
    en: { ...data.getSettings().en, contact: { hours: s(fd, 'en_hours').slice(0, 120) } },
  });
  done('/yonetim/ayarlar', 'Ayarlar kaydedildi.');
}

/* ---------- canlı önizlemeden yerinde düzenleme ---------- */
const INLINE_HOME = ['heroTitle', 'heroLead', 'servicesTitle', 'servicesLead', 'projectsTitle', 'processTitle', 'packagesTitle', 'blogTitle', 'faqTitle', 'closingTitle', 'closingButton'] as const;
/**
 * Önizlemede değiştirilen tek bir yazıyı kaydeder. Anahtar biçimleri: t:<metin>, h:<ana sayfa alanı>, service:<id>:title|short.
 * lang 'en' ise İngilizce karşılığa (settings.en / hizmetin en'i) yazar; diğer İngilizce alanlar korunur.
 */
export async function saveInlineAction(key: string, raw: string, lang: 'tr' | 'en' = 'tr'): Promise<{ ok: true } | { error: string }> {
  if (!(await isAdmin())) return { error: 'Oturum süresi doldu. Yeniden giriş yapın.' };
  const value = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (!value) return { error: 'Yazı boş bırakılamaz.' };
  if (value.length > 600) return { error: 'Yazı en fazla 600 karakter olabilir.' };
  const en = lang === 'en';
  const [kind, a, b] = String(key).split(':');
  const st = data.getSettings();
  if (kind === 't' && TEXT_GROUPS.some((g) => g.items.some(([k]) => k === a))) {
    data.saveSettings(en ? { en: { ...st.en, texts: { ...st.en?.texts, [a]: value } } } : { texts: { ...st.texts, [a]: value } });
  } else if (kind === 'h' && (INLINE_HOME as readonly string[]).includes(a)) {
    data.saveSettings(en ? { en: { ...st.en, home: { ...st.en?.home, [a]: value } } } : { home: { ...st.home, [a]: value } });
  } else if (kind === 'service' && (b === 'title' || b === 'short')) {
    const sv = data.getServiceById(Number(a));
    if (!sv) return { error: 'Hizmet bulunamadı.' };
    const v = value.slice(0, b === 'title' ? 80 : 300);
    data.saveService(en ? { ...sv, en: { ...sv.en, [b]: v } } : { ...sv, [b]: v });
  } else return { error: 'Bu alan buradan düzenlenemiyor.' };
  revalidatePath('/', 'layout');
  return { ok: true };
}
