'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { KINDS } from '@/lib/upload';
import { addUploadedMedia, deleteMedia, getMediaMeta, replaceMediaData, updateMediaAlt } from '@/lib/media';

/* Medya kitaplığı: görseller veritabanında tutulur; dosya içeriği her zaman ilk baytlarından (imza) doğrulanır. */
const BASE = '/yonetim/medya';
const MAX = 5 * 1024 * 1024;
const MAX_FILES = 20;
type Ext = 'png' | 'jpg' | 'webp';

async function must() { if (!(await isAdmin())) redirect('/yonetim/giris'); }
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const q = (p: Record<string, string>) => `${BASE}?${new URLSearchParams(p)}`;
const done = (msg: string, sec?: string): never => { revalidatePath('/', 'layout'); redirect(`${q({ ...(sec ? { sec } : {}), ok: msg })}${sec ? '#detay' : ''}`); };
const fail = (msg: string, sec?: string): never => redirect(`${q({ ...(sec ? { sec } : {}), hata: msg })}${sec ? '#detay' : ''}`);

/** Kayıt yolu: yerleşik "img/..." ya da yüklenen "media/<32hex>.<uzantı>"; veritabanında bulunmalı. */
function pathOf(fd: FormData) {
  const p = s(fd, 'path');
  if (!/^(img\/(?!.*\.\.)[\w./-]+|media\/[a-f0-9]{32}\.(png|jpg|webp))$/.test(p) || !getMediaMeta(p)) fail('Görsel bulunamadı.');
  return p;
}

/** Dosyayı bellekte doğrular: boyut ve gerçek türü (PNG/JPG/WEBP imzası). Uzantıya güvenilmez. */
async function readImage(f: File): Promise<{ data: Uint8Array; ext: Ext } | { error: string }> {
  if (f.size > MAX) return { error: `${f.name}: 5 MB sınırını aşıyor.` };
  const buf = Buffer.from(await f.arrayBuffer());
  const ext = (['png', 'jpg', 'webp'] as const).find((k) => KINDS[k].sig(buf));
  if (!ext) return { error: `${f.name}: PNG, JPG ya da WEBP görsel değil.` };
  return { data: new Uint8Array(buf), ext };
}
const files = (fd: FormData, k: string) => fd.getAll(k).filter((f): f is File => f instanceof File && f.size > 0);

export async function uploadMediaAction(fd: FormData) {
  await must();
  const list = files(fd, 'files');
  if (!list.length) fail('Yüklemek için en az bir görsel seçin.');
  if (list.length > MAX_FILES) fail(`Tek seferde en fazla ${MAX_FILES} görsel yükleyebilirsiniz.`);
  const alt = { tr: s(fd, 'altTr').slice(0, 300), en: s(fd, 'altEn').slice(0, 300) };
  const errors: string[] = [];
  let last = '';
  for (const f of list) {
    const r = await readImage(f);
    if ('error' in r) { errors.push(r.error); continue; }
    last = addUploadedMedia(r.data, r.ext, alt).path;
  }
  const n = list.length - errors.length;
  if (!n) fail(errors.join(' '));
  revalidatePath('/', 'layout');
  const msg = `${n} görsel yüklendi.${errors.length ? ` Yüklenemeyenler: ${errors.join(' ')}` : ''}`;
  redirect(`${q({ tur: 'yuklenen', ...(n === 1 ? { sec: last } : {}), [errors.length ? 'hata' : 'ok']: msg })}${n === 1 ? '#detay' : ''}`);
}

export async function saveAltAction(fd: FormData) {
  await must();
  const p = pathOf(fd);
  updateMediaAlt(p, s(fd, 'altTr'), s(fd, 'altEn'));
  done('Açıklamalar kaydedildi.', p);
}

/** Görselin içeriğini değiştirir; adres aynı kalır. Tür, adresin uzantısıyla aynı olmalı (sunulan dosya türü yoldan belirlenir). */
export async function replaceMediaAction(fd: FormData) {
  await must();
  const p = pathOf(fd);
  const [f] = files(fd, 'file');
  if (!f) fail('Yeni görseli seçin.', p);
  const r = await readImage(f);
  if ('error' in r) fail(r.error, p);
  const { data, ext } = r as { data: Uint8Array; ext: Ext };
  const want = p.split('.').pop()!.toLowerCase().replace('jpeg', 'jpg');
  if (ext !== want) fail(`Bu adres ${want.toUpperCase()} türünde; aynı türde bir görsel seçin.`, p);
  replaceMediaData(p, data);
  done('Görsel değiştirildi; adresi aynı kaldı.', p);
}

export async function deleteMediaAction(fd: FormData) {
  await must();
  const p = pathOf(fd);
  const r = deleteMedia(p);
  if ('usedIn' in r) fail(`Görsel kullanımda, silinmedi: ${r.usedIn.join(', ')}.`, p);
  done('Görsel silindi.');
}

/** Yazı editöründen tek görsel yükler; sayfa yönlendirmesi yapmaz, editöre adres ve ölçüleri döndürür. */
export async function uploadInlineImageAction(fd: FormData): Promise<{ src: string; w: number | null; h: number | null } | { error: string }> {
  if (!(await isAdmin())) return { error: 'Oturum süresi doldu; yeniden giriş yapın.' };
  const f = files(fd, 'file')[0];
  if (!f) return { error: 'Bir görsel seçin.' };
  const r = await readImage(f);
  if ('error' in r) return r;
  const m = addUploadedMedia(r.data, r.ext, { tr: s(fd, 'alt').slice(0, 300) });
  revalidatePath('/yonetim/medya');
  return { src: m.url, w: m.width, h: m.height };
}
