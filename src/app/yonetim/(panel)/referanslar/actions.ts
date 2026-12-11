'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { slugify } from '@/lib/format';
import { KINDS } from '@/lib/upload';
import { addUploadedMedia } from '@/lib/media';
import { deleteRef, refSlugTaken, saveRef } from '@/lib/refs';
import { REF_GROUPS, type RefGroup } from '@/lib/references';

async function must() { if (!(await isAdmin())) redirect('/yonetim/giris'); }
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const done = (to: string, msg: string): never => { revalidatePath('/', 'layout'); redirect(`${to}${to.includes('?') ? '&' : '?'}ok=${encodeURIComponent(msg)}`); };
const fail = (to: string, msg: string): never => redirect(`${to}${to.includes('?') ? '&' : '?'}hata=${encodeURIComponent(msg)}`);

const SHOTS = [['pc1', 'masaüstü'], ['mobil1', 'mobil']] as const;
const MAX = 5 * 1024 * 1024;
const shotPath = z.string().max(300).refine((v) => !v || /^\/(img|media)\/[\w./-]+$/.test(v));

/** Dosya türü uzantıdan değil içeriğin ilk baytlarından belirlenir; diske yazılmaz. */
function imageKind(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  return (['png', 'jpg', 'webp'] as const).find((k) => KINDS[k].sig(buf)) ?? null;
}

export async function saveRefAction(fd: FormData) {
  await must();
  const id = Number(s(fd, 'id')) || undefined;
  const back = `/yonetim/referanslar/${id ?? 'yeni'}`;
  const name = s(fd, 'name');
  const slug = slugify(s(fd, 'slug') || name);
  const v = z.object({
    name: z.string().min(2).max(80),
    slug: z.string().min(2),
    url: z.string().max(300).url().startsWith('https://'),
    sector: z.string().min(2).max(80),
    sectorEn: z.string().max(80),
    group: z.enum(REF_GROUPS.map((g) => g.id) as [RefGroup, ...RefGroup[]]),
  }).safeParse({ name, slug, url: s(fd, 'url'), sector: s(fd, 'sector'), sectorEn: s(fd, 'sectorEn'), group: s(fd, 'group') });
  if (!v.success) fail(back, 'Ad, https:// ile başlayan site adresi, sektör ve grup zorunludur.');
  const r = v.data!;
  if (refSlugTaken(slug, id)) fail(back, 'Bu kısa ad başka bir referansta kullanılıyor.');

  // Önce tüm görseller doğrulanır; hata varsa hiçbir şey kaydedilmez.
  const shots: Record<string, string> = {};
  const uploads: { key: string; buf: Buffer; ext: 'png' | 'jpg' | 'webp'; label: string }[] = [];
  for (const [key, label] of SHOTS) {
    const path = s(fd, key);
    if (!shotPath.safeParse(path).success) fail(back, `Ekran görüntüsü (${label}) /img/... ya da /media/... ile başlamalı.`);
    shots[key] = path;
    const file = fd.get(`${key}_file`);
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX) fail(back, `Ekran görüntüsü (${label}) en fazla 5 MB olabilir.`);
      const buf = Buffer.from(await file.arrayBuffer());
      const ext = imageKind(buf);
      if (!ext) fail(back, `Ekran görüntüsü (${label}) PNG, JPG ya da WebP olmalı.`);
      uploads.push({ key, buf, ext: ext!, label });
    }
  }
  for (const u of uploads) shots[u.key] = addUploadedMedia(u.buf, u.ext, { tr: `${r.name} ${u.label} ekran görüntüsü` }).url;

  const newId = saveRef({
    id, slug, name: r.name, url: r.url, sector: r.sector, sectorEn: r.sectorEn || undefined, group: r.group,
    shots: { pc: [shots.pc1].filter(Boolean), mobil: [shots.mobil1].filter(Boolean) },
    sort: Number(s(fd, 'sort')) || 0, published: fd.get('published') === 'on',
  });
  done(`/yonetim/referanslar/${newId}`, 'Referans kaydedildi.');
}

export async function deleteRefAction(fd: FormData) {
  await must();
  deleteRef(Number(s(fd, 'id')));
  done('/yonetim/referanslar', 'Referans silindi.');
}
